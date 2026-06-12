import { faker } from "@faker-js/faker";
import { FieldDefinition } from "@mockapi/types";

export function generateFieldValue(field: FieldDefinition): unknown {
  switch (field.type) {
    case "uuid":
      return faker.string.uuid();

    case "string":
      return faker.lorem.words(3);

    case "number": {
      const min = field.min ?? 1;
      const max = field.max ?? 1000;
      return faker.number.int({ min, max });
    }

    case "boolean":
      return faker.datatype.boolean();

    case "date": {
      if (field.past) return faker.date.past().toISOString();
      if (field.future) return faker.date.future().toISOString();
      return faker.date.recent().toISOString();
    }

    case "email":
      return faker.internet.email().toLowerCase();

    case "url":
      return faker.internet.url();

    case "phone":
      return faker.phone.number();

    case "fullName":
      return faker.person.fullName();

    case "firstName":
      return faker.person.firstName();

    case "lastName":
      return faker.person.lastName();

    case "address":
      return faker.location.streetAddress();

    case "city":
      return faker.location.city();

    case "country":
      return faker.location.country();

    case "zipCode":
      return faker.location.zipCode();

    case "enum": {
      const values = field.values ?? [];
      return faker.helpers.arrayElement(values);
    }

    default:
      return null;
  }
}
