import Olm from '@matrix-org/olm';

let olmInitialized = false;

export async function initOlm() {
  if (!olmInitialized) {
    await Olm.init({ locateFile: () => '/olm.wasm' });
    olmInitialized = true;
  }
}

function getAccountKey(userId: string) {
  return `sevaconnect_olm_account_${userId}`;
}

export async function loadOrCreateAccount(userId: string): Promise<Olm.Account> {
  await initOlm();
  const account = new Olm.Account();
  const pickle = localStorage.getItem(getAccountKey(userId));

  if (pickle) {
    account.unpickle('sevaconnect-default-pass', pickle);
  } else {
    account.create();
    saveAccount(userId, account);
  }

  return account;
}

export function saveAccount(userId: string, account: Olm.Account) {
  const pickle = account.pickle('sevaconnect-default-pass');
  localStorage.setItem(getAccountKey(userId), pickle);
}
