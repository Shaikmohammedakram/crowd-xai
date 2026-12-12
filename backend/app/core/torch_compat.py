"""
core/torch_compat.py

Compatibility guard for PyTorch + Ultralytics on Windows hosts where the
optional `optree._C` native extension cannot be loaded (e.g. blocked by
Application Control policies). When `optree._C` fails to load, disables
PyTorch Dynamo's C++ pytree polyfill so PyTorch uses its built-in pure-Python
pytree implementation.
"""


def ensure_torch_compat() -> None:
    try:
        import optree._C  # noqa: F401
    except (ImportError, OSError):
        try:
            import torch.utils._pytree as _pytree
            _pytree._cxx_pytree_dynamo_traceable = False
        except Exception:
            pass
