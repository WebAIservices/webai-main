/** Error classes shared by server code and client-safe modules (no server imports here). */

export class UnauthenticatedError extends Error {
  constructor() {
    super("Not signed in");
  }
}

export class ForbiddenError extends Error {
  constructor(permission: string) {
    super(`Missing permission: ${permission}`);
  }
}

export class DataAccessError extends Error {}
