/** The TMS clearly said no (a 4xx reply). Sending the same request again will not help. */
export class TmsRejected extends Error {
  override name = "TmsRejected";
  constructor(
    readonly httpStatus: number,
    readonly code: string,
    message: string,
  ) {
    super(`${code}: ${message}`);
  }
}

/**
 * We do not know what happened: a timeout, a dropped connection, a 5xx, or no time left to ask.
 * This is not a failure. For a write, the TMS may well have done it.
 */
export class TmsNoAnswer extends Error {
  override name = "TmsNoAnswer";
  constructor(
    readonly detail: string,
    /** False only when we are sure that no request reached the TMS. */
    readonly mayHaveArrived: boolean,
  ) {
    super(`No clear answer from the TMS (${detail})`);
  }
}
