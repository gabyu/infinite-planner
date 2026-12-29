// Who may delete their own account from "I already use Discord": someone who has just signed up with Infinite
// Flight by mistake, and has nothing to lose. Anything else keeps the account.
export function canDiscard(account: { providers: string[]; role: string | null; blocked: boolean | null; plans: number; likes: number }) {
  return (
    account.providers.length === 1 &&
    account.providers[0] === "custom:infinite-flight" &&
    account.role === "user" &&
    // A blocked pilot must not get a clean account by deleting this one.
    account.blocked === false &&
    account.plans === 0 &&
    account.likes === 0
  )
}
