import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Team() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const res = await axios.get('/api/members');
        if (Array.isArray(res.data) && res.data.length > 0) {
          // Sort: Leaders first
          const sortedMembers = res.data.sort((a, b) => {
            if (a.memberType === 'Leader' && b.memberType !== 'Leader') return -1;
            if (a.memberType !== 'Leader' && b.memberType === 'Leader') return 1;
            return 0;
          });
          setMembers(sortedMembers);
        } else {
          // Fallback placeholders
          setMembers([
            { id: 1, name: 'Alex Johnson', role: 'President', memberType: 'Leader', photoUrl: 'https://ui-avatars.com/api/?name=Alex+Johnson&background=163832&color=DAF1DE' },
            { id: 2, name: 'Samantha Lee', role: 'Vice President', memberType: 'Leader', photoUrl: 'https://ui-avatars.com/api/?name=Samantha+Lee&background=163832&color=DAF1DE' },
            { id: 3, name: 'Michael Chen', role: 'Technical Head', memberType: 'Leader', photoUrl: 'https://ui-avatars.com/api/?name=Michael+Chen&background=163832&color=DAF1DE' },
            { id: 4, name: 'Emily Davis', role: 'Core Member', memberType: 'Member', photoUrl: 'https://ui-avatars.com/api/?name=Emily+Davis&background=163832&color=DAF1DE' },
            { id: 5, name: 'David Smith', role: 'Core Member', memberType: 'Member', photoUrl: 'https://ui-avatars.com/api/?name=David+Smith&background=163832&color=DAF1DE' },
            { id: 6, name: 'Jessica Wilson', role: 'Core Member', memberType: 'Member', photoUrl: 'https://ui-avatars.com/api/?name=Jessica+Wilson&background=163832&color=DAF1DE' },
            { id: 7, name: 'Daniel Brown', role: 'Core Member', memberType: 'Member', photoUrl: 'https://ui-avatars.com/api/?name=Daniel+Brown&background=163832&color=DAF1DE' },
            { id: 8, name: 'Sophia Taylor', role: 'Core Member', memberType: 'Member', photoUrl: 'https://ui-avatars.com/api/?name=Sophia+Taylor&background=163832&color=DAF1DE' }
          ]);
        }
      } catch (err) {
        setMembers([
          { id: 1, name: 'Alex Johnson', role: 'President', memberType: 'Leader', photoUrl: 'https://ui-avatars.com/api/?name=Alex+Johnson&background=163832&color=DAF1DE' },
          { id: 2, name: 'Samantha Lee', role: 'Vice President', memberType: 'Leader', photoUrl: 'https://ui-avatars.com/api/?name=Samantha+Lee&background=163832&color=DAF1DE' },
          { id: 3, name: 'Michael Chen', role: 'Technical Head', memberType: 'Leader', photoUrl: 'https://ui-avatars.com/api/?name=Michael+Chen&background=163832&color=DAF1DE' },
          { id: 4, name: 'Emily Davis', role: 'Core Member', memberType: 'Member', photoUrl: 'https://ui-avatars.com/api/?name=Emily+Davis&background=163832&color=DAF1DE' },
          { id: 5, name: 'David Smith', role: 'Core Member', memberType: 'Member', photoUrl: 'https://ui-avatars.com/api/?name=David+Smith&background=163832&color=DAF1DE' },
          { id: 6, name: 'Jessica Wilson', role: 'Core Member', memberType: 'Member', photoUrl: 'https://ui-avatars.com/api/?name=Jessica+Wilson&background=163832&color=DAF1DE' },
          { id: 7, name: 'Daniel Brown', role: 'Core Member', memberType: 'Member', photoUrl: 'https://ui-avatars.com/api/?name=Daniel+Brown&background=163832&color=DAF1DE' },
          { id: 8, name: 'Sophia Taylor', role: 'Core Member', memberType: 'Member', photoUrl: 'https://ui-avatars.com/api/?name=Sophia+Taylor&background=163832&color=DAF1DE' }
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchMembers();
  }, []);

  return (
    <div className="min-h-screen bg-[#051F20] pt-32 pb-24 px-4 sm:px-6 lg:px-8 relative z-10">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16 text-center">
          <h1 className="font-heading text-5xl font-bold text-[#DAF1DE] inline-block relative">
            Our Team
            <div className="absolute -bottom-3 left-1/4 w-1/2 h-1.5 bg-[#8EB69B] rounded-full"></div>
          </h1>
          <p className="font-body text-xl text-[#8EB69B] mt-8 max-w-2xl mx-auto">
            Meet the dedicated individuals driving the vision and mission of The AI Wings club.
          </p>
        </div>

        {loading ? (
          <div className="text-[#8EB69B] text-xl font-heading animate-pulse text-center">Loading team...</div>
        ) : members.length === 0 ? (
          <div className="bg-[#163832] border border-[#235347] rounded-xl p-12 text-center text-[#DAF1DE] text-xl font-heading">
            No team members found
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
            {members.map((member) => (
              <div key={member.id || member._id} className="flex flex-col items-center group">
                <div className="w-[120px] h-[120px] rounded-full overflow-hidden border-4 border-[#235347] group-hover:border-[#8EB69B] transition-colors duration-300 mb-6 shadow-lg">
                  <img 
                    src={member.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=163832&color=DAF1DE`} 
                    alt={member.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=163832&color=DAF1DE`; }}
                  />
                </div>
                <h3 className="font-heading text-xl font-bold text-[#DAF1DE] text-center mb-3">
                  {member.name}
                </h3>
                <div className="bg-[#8EB69B] text-[#051F20] font-bold text-xs px-4 py-1.5 rounded-full tracking-wide text-center">
                  {member.role}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
