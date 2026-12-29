/** Runs at most `max` async tasks at once; later tasks wait their turn in arrival order. */
export class ConcurrencyLimit {
    private active = 0
    private readonly waiting: Array<() => void> = []

    constructor(private readonly max: number) {}

    async run<T>(task: () => Promise<T>): Promise<T> {
        if (this.active >= this.max) {
            await new Promise<void>(resolve => this.waiting.push(resolve))
        } else {
            this.active++
        }
        try {
            return await task()
        } finally {
            // Hand the slot straight to the next waiter so a newcomer cannot jump the queue.
            const next = this.waiting.shift()
            if (next) next()
            else this.active--
        }
    }
}
