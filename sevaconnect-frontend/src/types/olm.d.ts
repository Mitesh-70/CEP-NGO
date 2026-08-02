declare module '@matrix-org/olm' {
  namespace Olm {
    function init(opts?: { locateFile?: (file: string) => string }): Promise<void>;

    class Account {
      create(): void;
      pickle(key: string): string;
      unpickle(key: string, pickle: string): void;
      identity_keys(): string;
      one_time_keys(): string;
      generate_one_time_keys(count: number): void;
      mark_keys_as_published(): void;
      remove_one_time_keys(session: Session): void;
      free(): void;
    }

    class Session {
      create_outbound(account: Account, identityKey: string, oneTimeKey: string): void;
      create_inbound(account: Account, body: string): void;
      pickle(key: string): string;
      unpickle(key: string, pickle: string): void;
      encrypt(plaintext: string): { type: number; body: string };
      decrypt(messageType: number, ciphertext: string): string;
      free(): void;
    }
  }

  export = Olm;
}
