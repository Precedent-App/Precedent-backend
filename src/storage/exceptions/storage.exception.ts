export class StorageException extends Error {
  constructor(
    message: string,
    public readonly originalError?: any,
  ) {
    super(message);
    this.name = 'StorageException';
    // Set the prototype explicitly.
    Object.setPrototypeOf(this, StorageException.prototype);
  }
}
