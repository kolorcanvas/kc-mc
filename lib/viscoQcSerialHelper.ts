export interface SerialPortLike {
  open: (options: {
    baudRate: number;
    dataBits?: 7 | 8;
    parity?: "none" | "even" | "odd";
    stopBits?: 1 | 2;
  }) => Promise<void>;
  close: () => Promise<void>;
  setSignals?: (signals: {
    dataTerminalReady?: boolean;
    requestToSend?: boolean;
  }) => Promise<void>;
  getInfo?: () => { usbVendorId?: number; usbProductId?: number };
  readable: ReadableStream<Uint8Array> | null;
}

export interface NavigatorWithSerial {
  serial?: {
    requestPort: (options?: {
      filters?: Array<{ usbVendorId?: number; usbProductId?: number }>;
    }) => Promise<SerialPortLike>;
    getPorts: () => Promise<SerialPortLike[]>;
  };
}

export interface GlobalSerialState {
  port: SerialPortLike | null;
  reader: ReadableStreamDefaultReader<Uint8Array> | null;
  closeInFlight: Promise<void> | null;
}

export function getViscoQcSerialState(): GlobalSerialState {
  const g = globalThis as unknown as { __viscoQcSerialState?: GlobalSerialState };
  if (!g.__viscoQcSerialState) {
    g.__viscoQcSerialState = { port: null, reader: null, closeInFlight: null };
  }
  return g.__viscoQcSerialState;
}

export async function releaseViscoQcSerialHandles(
  localPortRef?: { current: SerialPortLike | null },
  localReaderRef?: { current: ReadableStreamDefaultReader<Uint8Array> | null }
): Promise<void> {
  const state = getViscoQcSerialState();
  if (state.closeInFlight) {
    await state.closeInFlight;
  }
  const doClose = async () => {
    const readers = Array.from(
      new Set([localReaderRef?.current, state.reader].filter(Boolean))
    ) as ReadableStreamDefaultReader<Uint8Array>[];
    for (const r of readers) {
      try {
        await r.cancel();
      } catch {
        // ignore cancel error
      }
      try {
        r.releaseLock();
      } catch {
        // ignore release error
      }
    }
    if (localReaderRef) localReaderRef.current = null;
    state.reader = null;

    const ports = Array.from(
      new Set([localPortRef?.current, state.port].filter(Boolean))
    ) as SerialPortLike[];
    for (const p of ports) {
      try {
        await p.close();
      } catch {
        // ignore close error
      }
    }
    if (localPortRef) localPortRef.current = null;
    state.port = null;
  };
  state.closeInFlight = doClose().finally(() => {
    state.closeInFlight = null;
  });
  await state.closeInFlight;
}
