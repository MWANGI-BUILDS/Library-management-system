import { useEffect, useState } from "react";
import { API_URL, AUTH_TOKEN_KEY, responseError } from "../utils/api";

const today = new Date();
const minimumDate = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0"),
].join("-");

export default function SpaceBookingPage() {
  const [form, setForm] = useState({ space: "", date: "", startTime: "", endTime: "" });
  const [spaces, setSpaces] = useState([]);
  const [spacesError, setSpacesError] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/bookings/spaces`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(await responseError(response, "Unable to load available spaces."));
        return response.json();
      })
      .then((payload) => setSpaces(Array.isArray(payload) ? payload : []))
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") setSpacesError(fetchError.message);
      });
    return () => controller.abort();
  }, []);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitted(false);
    setSubmitting(true);
    try {
      const startAt = new Date(`${form.date}T${form.startTime}:00`);
      const endAt = new Date(`${form.date}T${form.endTime}:00`);
      const response = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem(AUTH_TOKEN_KEY)}`,
        },
        body: JSON.stringify({
          spaceId: Number(form.space),
          startAt: startAt.toISOString(),
          endAt: endAt.toISOString(),
        }),
      });
      if (!response.ok) throw new Error(await responseError(response, "Unable to submit your booking."));
      setSubmitted(true);
      setForm({ space: "", date: "", startTime: "", endTime: "" });
    } catch (submitError) {
      setError(submitError.message || "Unable to submit your booking.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="form-page">
      <section className="form-panel">
        <p className="eyebrow">Plan your visit</p>
        <h1>Book a library space</h1>
        <form onSubmit={submit}>
          <label>Space
            <select name="space" value={form.space} onChange={updateField} required>
              <option value="">Choose a space</option>
              {spaces.map((space) => <option key={space.id} value={space.id}>{space.name}</option>)}
            </select>
          </label>
          {spacesError && <p className="form-error" role="alert">{spacesError}</p>}
          <label>Date
            <input name="date" type="date" min={minimumDate} value={form.date} onChange={updateField} required />
          </label>
          <div className="time-fields">
            <label>Start time
              <input name="startTime" type="time" value={form.startTime} onChange={updateField} required />
            </label>
            <label>End time
              <input name="endTime" type="time" min={form.startTime || undefined} value={form.endTime} onChange={updateField} required />
            </label>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          {submitted && <p className="form-success" role="status">Your booking request was submitted.</p>}
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? "Submitting..." : "Request booking"}
          </button>
        </form>
      </section>
    </main>
  );
}
