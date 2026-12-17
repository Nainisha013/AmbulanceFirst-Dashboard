// Gap A7: documents are never reachable by a public URL.
//
// A verification document lives in private storage and is readable only through a
// short-lived signed link issued after an authorization check. This module is the one
// place that answers "can this document be opened?", so no screen invents a URL.
//
// The storage adapter is not connected in this prototype, which is why the answer is
// always unavailable. That is deliberate: returning a plausible-looking URL from a
// fixture is exactly the failure this gap describes.

export interface DocumentAccess {
  documentId: string;
  available: boolean;
  reason: string;
  /** Always null: a public or permanent URL must never be produced for a document. */
  url: null;
  /** Signed-link lifetime in seconds once private storage is connected. */
  signedUrlTtlSeconds: number | null;
}

export const DOCUMENT_STORAGE_STATUS = {
  connected: false,
  bucket: 'verification-documents (private)',
  policy:
    'Read requires an authorized reviewer and a signed link valid for 300 seconds. Documents are never served from a public path and never cached in the browser.',
};

export function getDocumentAccess(documentId: string): DocumentAccess {
  return {
    documentId,
    available: false,
    reason: DOCUMENT_STORAGE_STATUS.connected
      ? 'Document storage is connected but no signed link was issued for this request.'
      : 'Private document storage is not connected in this build.',
    url: null,
    signedUrlTtlSeconds: DOCUMENT_STORAGE_STATUS.connected ? 300 : null,
  };
}

/** Guard for any future caller: a document must never be given a shareable URL. */
export function assertNoPublicDocumentUrl(url: string | null | undefined): never | void {
  if (url) {
    throw new Error(
      'A verification document must not be exposed through a public or permanent URL. Use a signed, short-lived link.'
    );
  }
}
