export type ApplicationErrorCode = 'bad_request' | 'not_found' | 'conflict'

export class ApplicationError extends Error {
  constructor(
    message: string,
    readonly code: ApplicationErrorCode
  ) {
    super(message)
    this.name = new.target.name
  }
}

export class BadRequestError extends ApplicationError {
  constructor(message: string) {
    super(message, 'bad_request')
  }
}

export class NotFoundError extends ApplicationError {
  constructor(message: string) {
    super(message, 'not_found')
  }
}

export class ConflictError extends ApplicationError {
  constructor(message: string) {
    super(message, 'conflict')
  }
}
