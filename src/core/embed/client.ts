import { EMBEDDING_DIMENSIONS } from "./quantize";
import EmbeddingWorker from "./worker?worker";

interface WorkerResponse {
  id: number;
  ok: boolean;
  dimensions?: number;
  vectors?: number[];
  error?: string;
}

export class EmbeddingClient {
  private worker: Worker | undefined;
  private pending = new Map<
    number,
    {
      resolve: (vectors: Float32Array[]) => void;
      reject: (error: Error) => void;
    }
  >();
  private sequence = 0;

  constructor(
    private readonly makeWorker: () => Worker = () => new EmbeddingWorker(),
  ) {}

  embed(texts: string[]): Promise<Float32Array[]> {
    if (texts.length === 0 || texts.length > 8)
      return Promise.reject(
        new RangeError("Embedding batches must contain 1 to 8 texts"),
      );
    if (!this.worker) {
      this.worker = this.makeWorker();
      this.worker.addEventListener(
        "message",
        (event: MessageEvent<unknown>) => {
          const response = event.data;
          if (
            response &&
            typeof response === "object" &&
            "id" in response &&
            typeof response.id === "number"
          )
            this.handleResponse(response as WorkerResponse, response.id);
        },
      );
      this.worker.addEventListener("error", () => this.terminate());
    }
    const id = ++this.sequence;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.worker?.postMessage({ id, texts });
    });
  }

  terminate(): void {
    this.worker?.terminate();
    this.worker = undefined;
    for (const pending of this.pending.values())
      pending.reject(new Error("Embedding worker terminated"));
    this.pending.clear();
  }

  // Worker messages are validated before resolving callers.
  handleResponse(response: WorkerResponse, id: number): void {
    const pending = this.pending.get(id);
    if (!pending) return;
    this.pending.delete(id);
    if (
      !response.ok ||
      response.dimensions !== EMBEDDING_DIMENSIONS ||
      !response.vectors ||
      response.vectors.length % EMBEDDING_DIMENSIONS !== 0
    ) {
      pending.reject(new Error(response.error ?? "Invalid embedding response"));
      return;
    }
    const vectors: Float32Array[] = [];
    for (
      let offset = 0;
      offset < response.vectors.length;
      offset += EMBEDDING_DIMENSIONS
    )
      vectors.push(
        Float32Array.from(
          response.vectors.slice(offset, offset + EMBEDDING_DIMENSIONS),
        ),
      );
    pending.resolve(vectors);
  }
}

export const embeddingClient = new EmbeddingClient();
