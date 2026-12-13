import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { NextRequest } from "next/server";
import { signToken } from "@mockapi/auth";
import { ProjectModel } from "@mockapi/db";

// Real route handlers and a real MongoDB; only the Redis connection is faked.
vi.mock("@/lib/redis", async () => {
  const { default: RedisMock } = await import("ioredis-mock");
  const redis = new RedisMock();
  return { getRedis: () => redis };
});

const JWT_SECRET = "test-only-secret-for-vitest";
const userSchema = (...fields: { name: string; type: string }[]) => ({
  resources: [{ name: "User", fields: [{ name: "id", type: "uuid" }, ...fields] }],
});

let mongo: MongoMemoryServer;
let projects: typeof import("@/app/api/projects/route");
let project: typeof import("@/app/api/projects/[id]/route");
let mock: typeof import("@/app/api/mock/[...slug]/route");

function request(path: string, method: string, body?: unknown) {
  const token = signToken({ userId: "owner-1", email: "o@example.com", role: "user" }, JWT_SECRET, "1h");
  return new NextRequest(`http://localhost${path}`, {
    method,
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function createProject() {
  const res = await projects.POST(
    request("/api/projects", "POST", { name: "Test", schema: userSchema({ name: "name", type: "fullName" }) })
  );
  expect(res.status).toBe(201);
  return (await res.json()).data as { id: string; apiKey: string };
}

const update = (id: string, body: unknown) =>
  project.PATCH(request(`/api/projects/${id}`, "PATCH", body), { params: Promise.resolve({ id }) });

const remove = (id: string) =>
  project.DELETE(request(`/api/projects/${id}`, "DELETE"), { params: Promise.resolve({ id }) });

const list = (apiKey: string, resource = "User") =>
  mock.GET(
    new NextRequest(`http://localhost/api/mock/${resource}`, { headers: { "x-api-key": apiKey } }),
    { params: Promise.resolve({ slug: [resource] }) }
  );

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  vi.stubEnv("MONGODB_URI", mongo.getUri());
  vi.stubEnv("JWT_SECRET", JWT_SECRET);
  // Imported here because lib/db reads MONGODB_URI when it loads.
  projects = await import("@/app/api/projects/route");
  project = await import("@/app/api/projects/[id]/route");
  mock = await import("@/app/api/mock/[...slug]/route");
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

describe("project changes reach the mock API immediately", () => {
  let id: string;
  let apiKey: string;

  beforeEach(async () => {
    ({ id, apiKey } = await createProject());
    // Warm the cache: the bug only appears after the API has been called.
    expect((await list(apiKey)).status).toBe(200);
  });

  it("rejects the API key of a deleted project", async () => {
    expect((await remove(id)).status).toBe(200);
    expect((await list(apiKey)).status).toBe(401);
  });

  it("rejects the API key of a paused project, and accepts it again once active", async () => {
    expect((await update(id, { status: "paused" })).status).toBe(200);
    expect((await list(apiKey)).status).toBe(401);

    expect((await update(id, { status: "active" })).status).toBe(200);
    expect((await list(apiKey)).status).toBe(200);
  });

  it("serves a resource added to the schema", async () => {
    const schema = userSchema({ name: "name", type: "fullName" });
    schema.resources.push({ name: "Post", fields: [{ name: "id", type: "uuid" }] });

    expect((await update(id, { schema })).status).toBe(200);
    expect((await list(apiKey, "Post")).status).toBe(200);
  });

  it("serves the new fields after a resource is edited", async () => {
    expect((await update(id, { schema: userSchema({ name: "city", type: "city" }) })).status).toBe(200);

    const { data } = await (await list(apiKey)).json();
    expect(Object.keys(data[0]).sort()).toEqual(["city", "id"]);
  });

  it("does not let a request already in progress cache the deleted project again", async () => {
    const fresh = await createProject(); // not cached yet, so the request reads MongoDB
    const findOne = ProjectModel.findOne.bind(ProjectModel);
    vi.spyOn(ProjectModel, "findOne").mockImplementationOnce((async (filter: { apiKey: string }) => {
      const old = await findOne(filter);
      await remove(fresh.id); // deleted after the read, before the result is cached
      return old;
    }) as never);

    expect((await list(fresh.apiKey)).status).toBe(200); // this one started before the delete
    expect((await list(fresh.apiKey)).status).toBe(401);
  });

  it("keeps existing records when the schema is not edited", async () => {
    const before = await (await list(apiKey)).json();
    expect((await update(id, { name: "Renamed" })).status).toBe(200);
    expect(await (await list(apiKey)).json()).toEqual(before);
  });
});
