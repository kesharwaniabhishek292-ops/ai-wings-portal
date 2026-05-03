import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('alerts');
  const [data, setData] = useState({ alerts: [], events: [], achievements: [], members: [] });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  
  const [alertForm, setAlertForm] = useState({ title: '', message: '' });
  const [eventForm, setEventForm] = useState({ title: '', date: '', description: '', isUpcoming: true });
  const [eventImages, setEventImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [achForm, setAchForm] = useState({ title: '', date: '', description: '' });
  const [memberForm, setMemberForm] = useState({ name: '', role: '', photoUrl: '', memberType: 'Member' });

  const token = localStorage.getItem('aiwings_jwt');

  useEffect(() => {
    if (!token) {
      navigate('/admin/login');
      return;
    }
    fetchData();
  }, [token, navigate]);

  // Cleanup object URLs to avoid memory leaks
  useEffect(() => {
    return () => {
      imagePreviews.forEach(url => URL.revokeObjectURL(url));
    };
  }, [imagePreviews]);

  const fetchData = async () => {
    try {
      const [al, ev, ac, mb] = await Promise.all([
        axios.get('/api/alerts'),
        axios.get('/api/events'),
        axios.get('/api/achievements'),
        axios.get('/api/members')
      ]);
      setData({
        alerts: Array.isArray(al.data) ? al.data : [],
        events: Array.isArray(ev.data) ? ev.data : [],
        achievements: Array.isArray(ac.data) ? ac.data : [],
        members: Array.isArray(mb.data) ? mb.data : []
      });
    } catch (err) {
      console.error('Error fetching data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('aiwings_jwt');
    navigate('/admin/login');
  };

  const handlePost = async (endpoint, payload, resetForm) => {
    try {
      await axios.post(`/api/${endpoint}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      resetForm();
      fetchData();
      alert('Posted successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to post. Session might be expired.');
    }
  };

  const handleDelete = async (endpoint, id) => {
    if (!window.confirm('Are you sure you want to delete this?')) return;
    try {
      await axios.delete(`/api/${endpoint}/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (err) {
      alert('Failed to delete item.');
    }
  };

  const handleEventImageChange = (e) => {
    const files = Array.from(e.target.files);
    setEventImages(files);
    
    // Generate previews
    const previews = files.map(file => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  const submitEvent = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', eventForm.title);
    formData.append('date', eventForm.date);
    formData.append('description', eventForm.description);
    formData.append('isUpcoming', eventForm.isUpcoming);
    
    eventImages.forEach(file => {
      formData.append('images', file);
    });

    handlePost('events', formData, () => {
      setEventForm({ title: '', date: '', description: '', isUpcoming: true });
      setEventImages([]);
      setImagePreviews([]);
      // Reset the file input visually
      document.getElementById('eventImageInput').value = '';
    });
  };

  if (loading) return <div className="min-h-screen bg-[#051F20] text-[#DAF1DE] flex items-center justify-center font-heading text-2xl relative z-50">Verifying Access...</div>;

  return (
    <div className="min-h-screen bg-[#051F20] flex flex-col md:flex-row relative z-50">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#0B2B26] border-r border-[#235347] flex flex-col shrink-0">
        <div className="p-6 border-b border-[#235347] flex items-center gap-3">
          <img src="/logo1.png" alt="Logo" className="h-8" />
          <span className="font-heading font-bold text-[#DAF1DE] text-lg tracking-wider">ADMIN</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {['alerts', 'events', 'achievements', 'members'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`w-full text-left px-4 py-3 rounded-lg font-body font-bold tracking-wide transition-colors ${
                activeTab === tab 
                  ? 'bg-[#8EB69B] text-[#051F20]' 
                  : 'text-[#8EB69B] hover:bg-[#163832] hover:text-[#DAF1DE]'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
        
        <div className="p-4 border-t border-[#235347]">
          <button 
            onClick={handleLogout}
            className="w-full bg-red-900/20 text-red-400 font-bold py-3 rounded-lg hover:bg-red-900/40 transition-colors border border-red-900/50"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto h-screen">
        <h1 className="font-heading text-4xl font-bold text-[#DAF1DE] mb-10 capitalize">{activeTab} Management</h1>
        
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
          
          {/* Post Form */}
          <div className="xl:col-span-1 bg-[#163832] p-8 rounded-xl border border-[#235347] sticky top-8 max-h-[85vh] overflow-y-auto overflow-x-hidden">
            <h2 className="font-heading text-2xl font-bold text-[#DAF1DE] mb-6">Create New</h2>
            
            {activeTab === 'alerts' && (
              <form onSubmit={e => { e.preventDefault(); handlePost('alerts', alertForm, () => setAlertForm({title:'', message:''})); }} className="space-y-5">
                <div>
                  <label className="text-[#8EB69B] text-sm font-bold mb-1 block">Alert Title</label>
                  <input required className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-2.5 text-[#DAF1DE] outline-none focus:border-[#8EB69B]" value={alertForm.title} onChange={e=>setAlertForm({...alertForm, title: e.target.value})} />
                </div>
                <div>
                  <label className="text-[#8EB69B] text-sm font-bold mb-1 block">Message</label>
                  <textarea required rows={4} className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-2.5 text-[#DAF1DE] outline-none focus:border-[#8EB69B]" value={alertForm.message} onChange={e=>setAlertForm({...alertForm, message: e.target.value})} />
                </div>
                <button type="submit" className="w-full bg-[#8EB69B] text-[#051F20] font-bold py-3 rounded-lg hover:bg-[#DAF1DE] transition-colors mt-2">Post Alert</button>
              </form>
            )}

            {activeTab === 'events' && (
              <form onSubmit={submitEvent} className="space-y-5">
                <div>
                  <label className="text-[#8EB69B] text-sm font-bold mb-1 block">Event Title</label>
                  <input required className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-2.5 text-[#DAF1DE] outline-none focus:border-[#8EB69B]" value={eventForm.title} onChange={e=>setEventForm({...eventForm, title: e.target.value})} />
                </div>
                <div>
                  <label className="text-[#8EB69B] text-sm font-bold mb-1 block">Date</label>
                  <input required type="date" className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-2.5 text-[#DAF1DE] outline-none focus:border-[#8EB69B] color-scheme-dark" value={eventForm.date} onChange={e=>setEventForm({...eventForm, date: e.target.value})} />
                </div>
                <div>
                  <label className="text-[#8EB69B] text-sm font-bold mb-1 block">Event Type</label>
                  <select className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-2.5 text-[#DAF1DE] outline-none focus:border-[#8EB69B]" value={eventForm.isUpcoming ? 'upcoming' : 'past'} onChange={e=>setEventForm({...eventForm, isUpcoming: e.target.value === 'upcoming'})}>
                    <option value="upcoming">Upcoming</option>
                    <option value="past">Past</option>
                  </select>
                </div>
                <div>
                  <label className="text-[#8EB69B] text-sm font-bold mb-1 block">Event Images</label>
                  <input 
                    id="eventImageInput"
                    type="file" 
                    accept="image/*" 
                    multiple 
                    onChange={handleEventImageChange}
                    className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-2.5 text-[#DAF1DE] outline-none focus:border-[#8EB69B] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#8EB69B] file:text-[#051F20] hover:file:bg-[#DAF1DE] cursor-pointer"
                  />
                  {imagePreviews.length > 0 && (
                    <div className="mt-4 flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                      {imagePreviews.map((preview, idx) => (
                        <img key={idx} src={preview} alt={`Preview ${idx}`} className="h-16 w-16 object-cover rounded border border-[#235347] shrink-0" />
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-[#8EB69B] text-sm font-bold mb-1 block">Description</label>
                  <textarea required rows={4} className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-2.5 text-[#DAF1DE] outline-none focus:border-[#8EB69B]" value={eventForm.description} onChange={e=>setEventForm({...eventForm, description: e.target.value})} />
                </div>
                <button type="submit" className="w-full bg-[#8EB69B] text-[#051F20] font-bold py-3 rounded-lg hover:bg-[#DAF1DE] transition-colors mt-2">Post Event</button>
              </form>
            )}

            {activeTab === 'achievements' && (
              <form onSubmit={e => { e.preventDefault(); handlePost('achievements', achForm, () => setAchForm({title:'', date:'', description:''})); }} className="space-y-5">
                <div>
                  <label className="text-[#8EB69B] text-sm font-bold mb-1 block">Achievement Title</label>
                  <input required className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-2.5 text-[#DAF1DE] outline-none focus:border-[#8EB69B]" value={achForm.title} onChange={e=>setAchForm({...achForm, title: e.target.value})} />
                </div>
                <div>
                  <label className="text-[#8EB69B] text-sm font-bold mb-1 block">Date</label>
                  <input required type="date" className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-2.5 text-[#DAF1DE] outline-none focus:border-[#8EB69B] color-scheme-dark" value={achForm.date} onChange={e=>setAchForm({...achForm, date: e.target.value})} />
                </div>
                <div>
                  <label className="text-[#8EB69B] text-sm font-bold mb-1 block">Description</label>
                  <textarea required rows={4} className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-2.5 text-[#DAF1DE] outline-none focus:border-[#8EB69B]" value={achForm.description} onChange={e=>setAchForm({...achForm, description: e.target.value})} />
                </div>
                <button type="submit" className="w-full bg-[#8EB69B] text-[#051F20] font-bold py-3 rounded-lg hover:bg-[#DAF1DE] transition-colors mt-2">Post Achievement</button>
              </form>
            )}

            {activeTab === 'members' && (
              <form onSubmit={e => { e.preventDefault(); handlePost('members', memberForm, () => setMemberForm({name:'', role:'', photoUrl:'', memberType:'Member'})); }} className="space-y-5">
                <div>
                  <label className="text-[#8EB69B] text-sm font-bold mb-1 block">Name</label>
                  <input required className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-2.5 text-[#DAF1DE] outline-none focus:border-[#8EB69B]" value={memberForm.name} onChange={e=>setMemberForm({...memberForm, name: e.target.value})} />
                </div>
                <div>
                  <label className="text-[#8EB69B] text-sm font-bold mb-1 block">Role</label>
                  <input required className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-2.5 text-[#DAF1DE] outline-none focus:border-[#8EB69B]" value={memberForm.role} onChange={e=>setMemberForm({...memberForm, role: e.target.value})} />
                </div>
                <div>
                  <label className="text-[#8EB69B] text-sm font-bold mb-1 block">Photo URL (Optional)</label>
                  <input className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-2.5 text-[#DAF1DE] outline-none focus:border-[#8EB69B]" value={memberForm.photoUrl} onChange={e=>setMemberForm({...memberForm, photoUrl: e.target.value})} placeholder="Leaves empty for default avatar" />
                </div>
                <div>
                  <label className="text-[#8EB69B] text-sm font-bold mb-1 block">Member Type</label>
                  <select className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-2.5 text-[#DAF1DE] outline-none focus:border-[#8EB69B]" value={memberForm.memberType} onChange={e=>setMemberForm({...memberForm, memberType: e.target.value})}>
                    <option value="Leader">Leader</option>
                    <option value="Member">Member</option>
                  </select>
                </div>
                <button type="submit" className="w-full bg-[#8EB69B] text-[#051F20] font-bold py-3 rounded-lg hover:bg-[#DAF1DE] transition-colors mt-2">Add Member</button>
              </form>
            )}
          </div>

          {/* List View */}
          <div className="xl:col-span-2 space-y-4">
            <h2 className="font-heading text-2xl font-bold text-[#DAF1DE] mb-6">Existing Entries</h2>
            {data[activeTab].length === 0 ? (
              <div className="bg-[#163832]/50 border border-[#235347] rounded-xl p-10 text-center text-[#8EB69B] font-medium text-lg border-dashed">
                No entries found for {activeTab}.
              </div>
            ) : (
              data[activeTab].map(item => (
                <div key={item.id} className="bg-[#0B2B26] border border-[#235347] rounded-xl p-6 flex justify-between items-start gap-6 hover:border-[#8EB69B] transition-colors">
                  <div className="flex-1">
                    <h3 className="font-heading font-bold text-[#DAF1DE] text-xl">
                      {item.title || item.name} 
                      {activeTab === 'events' && (
                        <span className={`ml-3 text-xs px-2 py-1 rounded-full font-bold uppercase tracking-wider ${item.isUpcoming ? 'bg-green-900/50 text-green-400' : 'bg-gray-800 text-gray-400'}`}>
                          {item.isUpcoming ? 'Upcoming' : 'Past'}
                        </span>
                      )}
                      {activeTab === 'members' && (
                        <span className="ml-3 text-xs bg-[#8EB69B]/20 text-[#8EB69B] px-2 py-1 rounded-full font-bold uppercase tracking-wider">
                          {item.memberType}
                        </span>
                      )}
                    </h3>
                    {item.date && <div className="inline-block bg-[#163832] text-[#8EB69B] text-xs font-mono px-2 py-1 rounded mt-2 mb-3 border border-[#235347]">{new Date(item.date).toLocaleDateString()}</div>}
                    {item.role && <div className="text-[#8EB69B] font-bold text-sm mt-1">{item.role}</div>}
                    <p className="font-body text-[#DAF1DE]/80 leading-relaxed mt-2">{item.message || item.description}</p>
                    
                    {activeTab === 'events' && item.imagePaths && item.imagePaths.length > 0 && (
                      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
                        {item.imagePaths.map((imgPath, idx) => (
                          <img key={idx} src={`http://localhost:5000/uploads/${imgPath}`} alt="Event image" className="h-16 w-16 object-cover rounded border border-[#235347] shrink-0" />
                        ))}
                      </div>
                    )}
                  </div>
                  <button 
                    onClick={() => handleDelete(activeTab, item.id)}
                    className="shrink-0 bg-[#051F20] border border-red-900/50 text-red-400 p-2.5 rounded-lg hover:bg-red-900/20 hover:text-red-300 transition-colors"
                    title="Delete Entry"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              ))
            )}
          </div>
          
        </div>
      </main>
    </div>
  );
}
