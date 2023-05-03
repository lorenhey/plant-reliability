from datetime import datetime, timedelta

from plant_reliability.analysis.bad_actors.engine import (
    BadActorConfig,
    identify_bad_actors,
)
from plant_reliability.core.domain.models import AssetState, Event, MaintenanceType
from plant_reliability.core.timeline.reconstruction import reconstruct_timeline
from plant_reliability.core.validation.data_quality import DataQualityEngine
from plant_reliability.reporting.html_generator import generate_html_report


def test_generate_html_report_handles_missing_end_times(tmp_path):
    start = datetime(2024, 1, 1, 0, 0)
    end = start + timedelta(hours=100)

    events = [
        Event(
            event_id="e1",
            asset_id="P-101",
            start_time=start + timedelta(hours=10),
            end_time=start + timedelta(hours=12),
            state=AssetState.FAILED,
            maintenance_type=MaintenanceType.CORRECTIVE,
            failure_mode="SEAL_LEAK",
            cost=500.0,
        ),
        Event(
            event_id="e2",
            asset_id="P-102",
            start_time=start + timedelta(hours=20),
            end_time=None,
            state=AssetState.FAILED,
            maintenance_type=MaintenanceType.CORRECTIVE,
            failure_mode=None,
            cost=250.0,
        ),
    ]

    dq = DataQualityEngine().evaluate_events(events, len(events))
    timelines = {
        a: reconstruct_timeline(a, events, start, end) for a in ("P-101", "P-102")
    }
    bad_actors = identify_bad_actors(events, timelines, BadActorConfig())

    out = tmp_path / "report.html"
    generate_html_report(dq, bad_actors, timelines, events, str(out))

    html = out.read_text(encoding="utf-8")
    assert "CC0 1.0 Universal" in html
    assert "P-101" in html
    assert "P-102" in html
    assert "N/D" in html
    assert 'data-theme="system"' in html
