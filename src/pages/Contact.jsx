import { useState } from 'react';
import axios from 'axios';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });

    try {
      // Re-use newsletter endpoint structure mapping contact form fields
      await axios.post('/api/newsletter', {
        submitterName: form.name,
        submitterEmail: form.email,
        activityTitle: 'General Contact Inquiry',
        description: form.message
      });
      setStatus({ type: 'success', message: 'Message sent successfully!' });
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      setStatus({ type: 'error', message: 'Failed to send message, please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#051F20] pt-32 pb-24 px-4 sm:px-6 lg:px-8 relative z-10">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
        
        {/* Left Side: Info */}
        <div>
          <h1 className="font-heading text-5xl font-bold text-[#DAF1DE] mb-6">Get in Touch</h1>
          <p className="font-body text-xl text-[#8EB69B] mb-12 leading-relaxed">
            Have questions about the club? Want to collaborate or sponsor an event? We'd love to hear from you.
          </p>

          <div className="space-y-8">
            <div className="flex items-start gap-4">
              <div className="bg-[#163832] p-3 rounded-lg text-[#8EB69B]">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
              </div>
              <div>
                <h3 className="font-heading font-bold text-[#DAF1DE] text-lg">Email Us</h3>
                <p className="font-body text-[#8EB69B]">contact@aiwings.example.com</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-[#163832] p-3 rounded-lg text-[#8EB69B]">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              </div>
              <div>
                <h3 className="font-heading font-bold text-[#DAF1DE] text-lg">Location</h3>
                <p className="font-body text-[#8EB69B]">Computer Science Block,<br/>Main Campus</p>
              </div>
            </div>
          </div>

          <div className="mt-12">
            <h3 className="font-heading font-bold text-[#DAF1DE] text-xl mb-4">Follow Us</h3>
            <div className="flex gap-4 flex-wrap">
              {['Twitter', 'LinkedIn', 'GitHub', 'Instagram'].map((social) => (
                <div key={social} className="px-5 py-2 border border-[#235347] rounded-lg text-[#8EB69B] hover:bg-[#8EB69B] hover:text-[#051F20] font-bold cursor-pointer transition-colors shadow-sm">
                  {social}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="bg-[#163832] border border-[#235347] rounded-2xl p-8 lg:p-10 shadow-2xl">
          <h2 className="font-heading text-2xl font-bold text-[#DAF1DE] mb-6">Send a Message</h2>
          
          {status.message && (
            <div className={`mb-6 p-4 rounded-lg font-bold text-center border ${status.type === 'success' ? 'bg-[#8EB69B]/20 border-[#8EB69B] text-[#DAF1DE]' : 'bg-red-900/40 border-red-500 text-red-200'}`}>
              {status.message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-[#8EB69B] font-body text-sm font-bold mb-2">Name</label>
              <input required type="text" className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-3 text-[#DAF1DE] focus:outline-none focus:border-[#8EB69B] transition-colors" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            </div>
            <div>
              <label className="block text-[#8EB69B] font-body text-sm font-bold mb-2">Email</label>
              <input required type="email" className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-3 text-[#DAF1DE] focus:outline-none focus:border-[#8EB69B] transition-colors" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>
            <div>
              <label className="block text-[#8EB69B] font-body text-sm font-bold mb-2">Message</label>
              <textarea required rows={5} className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-3 text-[#DAF1DE] focus:outline-none focus:border-[#8EB69B] transition-colors" value={form.message} onChange={e => setForm({...form, message: e.target.value})}></textarea>
            </div>
            <button type="submit" disabled={loading} className="w-full bg-[#8EB69B] text-[#051F20] font-bold text-lg py-4 rounded-lg hover:bg-[#DAF1DE] transition-colors disabled:opacity-50 mt-4 shadow-lg hover:shadow-[#DAF1DE]/20">
              {loading ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
