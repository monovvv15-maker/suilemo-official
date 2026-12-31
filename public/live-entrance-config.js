/* Operator-controlled release settings. No query string or visitor switch.
   Keep all flags false until verified, and require a separately approved public URL. */
window.SUIREMO_LIVE_RELEASE = Object.freeze({
  state: "preview",
  completed: false,
  iphonePassed: false,
  androidPassed: false,
  publicUrlVerified: false,
  ownerApproved: false,
  publicUrl: ""
});
