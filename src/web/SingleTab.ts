/**
 * SlicyWeb
 * Single Tab (online version)
 *
 * One SlicyWeb at a time in the browser, as in Windows (lot 171,
 * ADR-048; decision 175 Q18 A): the tab that runs SlicyWeb holds the
 * Web Lock "slicyweb-instance" of the site. A second tab does not start;
 * it shows "SlicyWeb is already open in another tab" with "Use here":
 * it then asks the first tab (BroadcastChannel "slicyweb-instance") to
 * stop. The first tab writes what is still to be written in the browser
 * (the callback given), lets the lock go and loads its page again, which
 * then shows the same message; the second tab takes the lock and starts.
 * Two tabs never change the same preferences or profiles at the same
 * time.
 *
 * Based on:
 * - DECISIONS.md (ADR-048)
 */

const LOCK = "slicyweb-instance";
const CHANNEL = "slicyweb-instance";
const TAKE_OVER = "take-over";

/** The parts of the browser used (the page by default; unit tests) */
export interface TabParts {
  locks: LockManager;
  openChannel: (name: string) => BroadcastChannel;
  reload: () => void;
}

function pageParts(): TabParts {
  return {
    locks: navigator.locks,
    openChannel: (name) => new BroadcastChannel(name),
    reload: () => window.location.reload(),
  };
}

export class SingleTab {
  private release: (() => void) | null = null;
  private channel: BroadcastChannel | null = null;

  public constructor(
    /** Called before the lock is let go: writes what is pending */
    private readonly beforeLeaving: () => Promise<void>,
    private readonly parts: TabParts = pageParts(),
  ) {}

  /** Takes the lock when no other tab holds it; true when taken */
  public tryAcquire(): Promise<boolean> {
    return this.request(true);
  }

  /** Asks the tab that holds the lock to stop, then waits for the lock */
  public async takeOver(): Promise<void> {
    const channel = this.parts.openChannel(CHANNEL);

    channel.postMessage(TAKE_OVER);
    channel.close();

    if (!(await this.request(false))) {
      throw new Error("The other tab did not stop.");
    }
  }

  private request(ifAvailable: boolean): Promise<boolean> {
    return new Promise((resolve, reject) => {
      this.parts.locks
        .request(LOCK, { ifAvailable }, (lock) => {
          if (!lock) {
            resolve(false);
            return undefined;
          }

          this.listen();
          resolve(true);

          // Held until this tab lets it go
          return new Promise<void>((done) => {
            this.release = done;
          });
        })
        .catch(reject);
    });
  }

  private listen(): void {
    this.channel = this.parts.openChannel(CHANNEL);
    this.channel.onmessage = (event: MessageEvent) => {
      if (event.data === TAKE_OVER) {
        void this.leave();
      }
    };
  }

  private async leave(): Promise<void> {
    try {
      await this.beforeLeaving();
    } catch (error) {
      console.error("SlicyWeb: data not written before leaving.", error);
    }

    this.channel?.close();
    this.channel = null;
    this.release?.();
    this.release = null;
    this.parts.reload();
  }
}
