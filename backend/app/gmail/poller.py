"""
DeteCxa - Background Gmail Poller Worker
Runs periodic synchronization in a non-blocking background daemon thread for local development.
Safely detects Flask's reloader to avoid spawning duplicate worker threads.
"""

import os
import time
import threading
from app.extensions import db
from app.models.connected_account import ConnectedAccount
from app.gmail.sync_service import GmailSyncService

_poller_thread = None
_stop_event = threading.Event()


def _run_sync_loop(app, interval_seconds: int):
    """Background loop that periodically syncs connected accounts."""
    print(f"[DeteCxa] Background Gmail poller worker started (interval: {interval_seconds}s).")
    while not _stop_event.is_set():
        with app.app_context():
            try:
                # Find all connected accounts with active credentials
                accounts = ConnectedAccount.query.filter_by(
                    provider='gmail',
                    connection_status='connected'
                ).all()

                for account in accounts:
                    if _stop_event.is_set():
                        break
                    try:
                        result = GmailSyncService.sync_account(account)
                        if result.get('new_emails_count', 0) > 0:
                            print(f"[DeteCxa] Synced {result['new_emails_count']} new emails for account {account.account_email or account.id}")
                    except Exception as acc_err:
                        print(f"[DeteCxa] Error polling account {account.id}: {acc_err}")

            except Exception as loop_err:
                print(f"[DeteCxa] Poller loop error: {loop_err}")

        # Sleep in increments of 1 second so shutdown responds immediately
        for _ in range(interval_seconds):
            if _stop_event.is_set():
                break
            time.sleep(1)

    print("[DeteCxa] Background Gmail poller worker stopped.")


def start_poller(app):
    """Start background poller thread if enabled and not duplicate."""
    global _poller_thread

    # In development mode, only run inside the reloader child process to avoid duplicate threads
    if app.debug and os.environ.get('WERKZEUG_RUN_MAIN') != 'true':
        return

    if not app.config.get('ENABLE_BACKGROUND_POLLING', False):
        return

    if _poller_thread is not None and _poller_thread.is_alive():
        return

    interval = app.config.get('GMAIL_POLLING_INTERVAL', 60)
    _stop_event.clear()
    _poller_thread = threading.Thread(
        target=_run_sync_loop,
        args=(app, interval),
        daemon=True,
        name="MailSentra-GmailPoller"
    )
    _poller_thread.start()


def stop_poller():
    """Stop the running background thread."""
    global _poller_thread
    _stop_event.set()
    if _poller_thread and _poller_thread.is_alive():
        _poller_thread.join(timeout=3)
        _poller_thread = None
