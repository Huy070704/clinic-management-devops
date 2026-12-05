import { useState, useId, useRef, useEffect } from 'react';
import { samePrescription, formFromResponse, prescriptionError, validatePrescription, MSG, toPayload } from './usePrescriptionForm';
import { toast } from 'sonner';

const EMPTY = { lines: [], notes: '', advice: '' };

export function usePrescriptionPanel({ api, onSaved, visitId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [savedForm, setSavedForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [pageError, setPageError] = useState('');
  const [saving, setSaving] = useState(false);
  const [checked, setChecked] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  // UC-90: the send dialog is open.
  const [sending, setSending] = useState(false);
  // UC-91: the submission history, opened from "Kết quả gửi".
  const [showHistory, setShowHistory] = useState(false);
  // UC-59 AF-03: the MSG109 confirmation, and the deletion in progress.
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const titleId = useId();
  const prescriptionRef = useRef(null);
  const dirty = !samePrescription(form, savedForm);

  useEffect(() => {
      const controller = new AbortController();
      api.getPrescription(visitId, controller.signal)
          .then((response) => {
              const loaded = formFromResponse(response);
              setData(response);
              setForm(loaded);
              setSavedForm(loaded);
          })
          .catch((error) => {
              if (error?.name !== 'AbortError') setLoadError(prescriptionError(error).message);
          })
          .finally(() => {
              if (!controller.signal.aborted) setLoading(false);
          });
      return () => controller.abort();
  }, [api, visitId, reloadKey]);

  // MSG38: warn before leaving the page with unsaved changes.
  useEffect(() => {
      if (!dirty) return undefined;
      const warn = (event) => {
          event.preventDefault();
          event.returnValue = '';
      };
      window.addEventListener('beforeunload', warn);
      return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const longTermAllowed = Boolean(data?.longTermAllowed);
  const change = (next) => {
      setForm(next);
      if (checked) setErrors(validatePrescription(next, longTermAllowed));
  };
  const setLine = (index) => (line) => change({ ...form, lines: form.lines.map((item, i) => (i === index ? line : item)) });

  const submit = async () => {
      const found = validatePrescription(form, longTermAllowed);
      setChecked(true);
      setErrors(found);
      if (Object.keys(found).length) {
          setPageError(found.lines ?? MSG.CHECK_FIELDS);
          return;
      }
      setSaving(true);
      setPageError('');
      try {
          const saved = await api.savePrescription(visitId, toPayload(form, data?.version));
          const values = formFromResponse(saved);
          setData(saved);
          setForm(values);
          setSavedForm(values);
          setChecked(false);
          toast.success(MSG.SAVED); // MSG03
          onSaved?.(saved);
      } catch (error) {
          const result = prescriptionError(error);
          setErrors(result.fields);
          setPageError(result.message);
      } finally {
          setSaving(false);
      }
  };

  // UC-59 AF-03: remove a prescription that was never sent; the form starts again empty.
  const remove = async () => {
      setDeleting(true);
      setPageError('');
      try {
          await api.deletePrescription(data.prescriptionId);
          setConfirmDelete(false);
          setShowHistory(false);
          toast.success(MSG.DELETED);
          setReloadKey((key) => key + 1);
      } catch (error) {
          setConfirmDelete(false);
          setPageError(prescriptionError(error).message);
      } finally {
          setDeleting(false);
      }
  };

  return {
    change,
    confirmDelete,
    data,
    deleting,
    dirty,
    errors,
    form,
    loadError,
    loading,
    longTermAllowed,
    pageError,
    prescriptionRef,
    remove,
    saving,
    sending,
    setConfirmDelete,
    setData,
    setForm,
    setLine,
    setReloadKey,
    setSavedForm,
    setSending,
    setShowHistory,
    showHistory,
    submit,
    titleId,
  };
}
