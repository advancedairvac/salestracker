"use client";
import { useState, useTransition } from "react";
import { saveFollowUpPreference } from "@/app/actions/follow-up-preferences";
import TimePicker from "@/components/ui/time-picker";
export default function FollowUpPreference({ initialTime }) {
  const [time, setTime] = useState(initialTime);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  return <div className="max-w-md space-y-3">
    <h2 className="text-lg font-bold uppercase">Follow-up notifications</h2>
    <TimePicker name="preferredFollowUpTime" label="Preferred notification time (Pacific)" value={time} onChange={e => setTime(e.target.value)} disabled={pending} required />
    <p className="text-sm text-neutral-600">Updates your future unsent follow-ups and provides the default for new opportunities assigned to you.</p>
    <button type="button" disabled={pending || !time} className="bg-black px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" onClick={() => startTransition(async () => {
      try { const result = await saveFollowUpPreference(time); setMessage(result.success ? "Preference saved." : result.error); } catch { setMessage("Unable to save preference."); }
    })}>{pending ? "Saving..." : "Save preference"}</button>
    <p role="status" className="text-sm">{message}</p>
  </div>;
}
