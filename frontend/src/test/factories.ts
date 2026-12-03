// Builders for API shapes, with plain defaults and per-test overrides. Add a builder when a test
// first needs one; TypeScript flags a builder that misses a field the type gains.
import type { PlateOut, RunOut, SlotIndex, StageOut } from "@/types/schedule";

let nextId = 1000;
const id = () => nextId++;

export function makeStage(overrides: Partial<StageOut> = {}): StageOut {
  const cellUseId = overrides.cell_use_id ?? id();
  const sampleId = overrides.sample_id === undefined ? id() : overrides.sample_id;
  return {
    slot_index: 0 as SlotIndex,
    well: "A01",
    cell_use_id: cellUseId,
    cell_id: id(),
    cell_ref: `CELL-${cellUseId}`,
    cell_home_well: "A01",
    use_number: 1,
    cell_max_uses: 3,
    cell_type: "sprq_nx",
    run_time_hours: 24,
    sample_id: sampleId,
    sample_pool_id: sampleId == null ? null : `POOL-${sampleId}`,
    sample_plate_id: null,
    sample_sanger_ids: [],
    insert_size_bp: null,
    barcodes: [],
    cell_use_status: "planned",
    cell_status: "open",
    cell_has_failed_use: false,
    tray_position: 1,
    tray_id: null,
    window_hours_elapsed: null,
    reuse_not_ready_hours: null,
    notes: null,
    ...overrides,
  };
}

export function makePlate(overrides: Partial<PlateOut> = {}): PlateOut {
  return {
    plate_id: id(),
    plate_index: 1,
    acquire_date: "2026-12-07",
    is_reuse: false,
    movie_hours: 24,
    status: "planned",
    planned_start_at: "2026-12-07T09:00:00Z",
    planned_end_at: "2026-12-08T09:00:00Z",
    actual_start_at: null,
    actual_end_at: null,
    stages: [],
    ...overrides,
  };
}

/** A one-plate run holding `stages` (pass `plates` instead for more). */
export function makeRun(overrides: Partial<RunOut> & { stages?: StageOut[] } = {}): RunOut {
  const { stages = [], ...rest } = overrides;
  return {
    run_id: id(),
    instrument_serial: "84001",
    load_date: "2026-12-07",
    run_name: null,
    status: "planned",
    cell_type: "sprq_nx",
    lock_until: "2026-12-09T09:00:00Z",
    is_locked: false,
    effective_start_at: null,
    starts_later_than_requested: false,
    plates: [makePlate({ stages })],
    ...rest,
  };
}
