import mongoose from "mongoose";

let connected = false;

export async function connectDB(uri: string): Promise<void> {
  if (connected) return;

  await mongoose.connect(uri);
  connected = true;

  mongoose.connection.on("disconnected", () => {
    connected = false;
  });
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
  connected = false;
}
