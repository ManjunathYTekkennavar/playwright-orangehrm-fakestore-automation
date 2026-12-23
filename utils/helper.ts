export class Helper {
  static convertPriceToNumber(price: string): number {
    const cleaned = price.replace(/[^0-9.]/g, '');
    return Number(cleaned);
  }
  /** Reads a required environment variable, failing with its name (never its value). */
  static requireEnv(name: string): string {
    const value = process.env[name];
    if (!value) {
      throw new Error(`${name} must be set`);
    }
    return value;
  }

  static getLoginDetails() {
    return {
      username: process.env.ADMIN_USERNAME ?? '',
      password: process.env.ADMIN_PASSWORD ?? '',
    };
  }
}
