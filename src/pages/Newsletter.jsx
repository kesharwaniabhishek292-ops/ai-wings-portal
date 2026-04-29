import { useState } from 'react';
import axios from 'axios';

export default function Newsletter() {
  const [form, setForm] = useState({ submitterName: '', submitterEmail: '', activityTitle: '', description: '' });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });

    try {
      await axios.post('/api/newsletter', form);
      setStatus({ type: 'success', message: 'Your submission has been forwarded to the AI Wings team' });
      setForm({ submitterName: '', submitterEmail: '', activityTitle: '', description: '' });
    } catch (err) {
      setStatus({ type: 'error', message: 'Something went wrong, try again' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#051F20] pt-32 pb-24 px-4 sm:px-6 lg:px-8 relative z-10 flex items-center justify-center">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-12">
          <h1 className="font-heading text-4xl font-bold text-[#DAF1DE] mb-4">Submit to Newsletter</h1>
          <p className="font-body text-lg text-[#8EB69B]">Share your achievements, project updates, or tech discoveries with the entire club.</p>
        </div>

        <div className="bg-[#163832] border border-[#235347] rounded-2xl p-8 shadow-2xl">
          {status.message && (
            <div className={`mb-6 p-4 rounded-lg font-bold text-center border ${status.type === 'success' ? 'bg-[#8EB69B]/20 border-[#8EB69B] text-[#DAF1DE]' : 'bg-red-900/40 border-red-500 text-red-200'}`}>
              {status.message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[#8EB69B] font-body text-sm font-bold mb-2">Your Name</label>
                <input required type="text" className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-3 text-[#DAF1DE] focus:outline-none focus:border-[#8EB69B] transition-colors" value={form.submitterName} onChange={e => setForm({...form, submitterName: e.target.value})} />
              </div>
              <div>
                <label className="block text-[#8EB69B] font-body text-sm font-bold mb-2">Email Address</label>
                <input required type="email" className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-3 text-[#DAF1DE] focus:outline-none focus:border-[#8EB69B] transition-colors" value={form.submitterEmail} onChange={e => setForm({...form, submitterEmail: e.target.value})} />
              </div>
            </div>
            
            <div>
              <label className="block text-[#8EB69B] font-body text-sm font-bold mb-2">Activity / Achievement Title</label>
              <input required type="text" className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-3 text-[#DAF1DE] focus:outline-none focus:border-[#8EB69B] transition-colors" value={form.activityTitle} onChange={e => setForm({...form, activityTitle: e.target.value})} />
            </div>

            <div>
              <label className="block text-[#8EB69B] font-body text-sm font-bold mb-2">Detailed Description</label>
              <textarea required rows={5} className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-3 text-[#DAF1DE] focus:outline-none focus:border-[#8EB69B] transition-colors" value={form.description} onChange={e => setForm({...form, description: e.target.value})}></textarea>
            </div>

            <button type="submit" disabled={loading} className="w-full bg-[#8EB69B] text-[#051F20] font-bold text-lg py-4 rounded-lg hover:bg-[#DAF1DE] transition-colors shadow-lg hover:shadow-[#DAF1DE]/20 disabled:opacity-50 mt-4">
              {loading ? 'Sending...' : 'Send to Admin'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
