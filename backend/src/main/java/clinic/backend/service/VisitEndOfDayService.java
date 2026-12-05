package clinic.backend.service;

// BR-22: dong cac luot kham chua hoan thanh cuoi ngay
/**
 * End-of-day job (BR-22, docs/state-transitions.md section 8): closes the visits of earlier days that are not
 * finished.
 */
public interface VisitEndOfDayService {

    // BR-22: dong moi luot cua cac ngay truoc
    /**
     * Cancels visits still waiting for the examination fee and abandons every other unfinished visit of an earlier
     * day, together with their unpaid receipts, unperformed paraclinical services and open records. Each visit is
     * closed in its own transaction; a visit that cannot be closed now is left for the next run.
     */
    Result closeUnfinishedVisits();

    // BR-22: ket qua tac vu cuoi ngay
    /** Visits cancelled, visits abandoned, and visits left for the next run. */
    record Result(int cancelled, int abandoned, int deferred) {

        // BR-22: tong so luot da xu ly
        public int total() {
            return cancelled + abandoned + deferred;
        }
    }
}
