import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { TaskStatus, Department, Task } from '../types';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { CheckCircle, Clock, AlertCircle, Users, Bell, Plus, Activity, Zap, XCircle, Check, MessageSquare, X, Send } from 'lucide-react';

interface AdminDashboardProps {
  view?: 'dashboard' | 'members' | 'tasks';
}

const COLORS = ['#DC0000', '#F59E0B', '#10B981', '#6B7280']; // Red, Amber, Emerald, Gray

const AdminDashboard: React.FC<AdminDashboardProps> = ({ view = 'dashboard' }) => {
  const { tasks, users, announcements, addAnnouncement, approveUser, rejectUser, addTask, addTaskComment } = useData();
  const [newAnnounceTitle, setNewAnnounceTitle] = useState('');
  const [newAnnounceContent, setNewAnnounceContent] = useState('');

  // Task Creation State
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskDept, setNewTaskDept] = useState<Department>(Department.TRANSMISSION);

  // Task Detail/Comment State
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [adminComment, setAdminComment] = useState('');

  // Stats Logic
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === TaskStatus.COMPLETED).length;
  const inProgressTasks = tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length;
  const pendingTasks = tasks.filter(t => t.status === TaskStatus.PENDING).length;

  const pendingUsers = users.filter(u => !u.isApproved);
  const activeUsers = users.filter(u => u.isApproved);

  const data = [
    { name: 'Completed', value: completedTasks },
    { name: 'In Progress', value: inProgressTasks },
    { name: 'Pending', value: pendingTasks },
    { name: 'Not Started', value: totalTasks - completedTasks - inProgressTasks - pendingTasks },
  ];

  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnounceTitle || !newAnnounceContent) return;
    
    addAnnouncement({
      id: `ann-${Date.now()}`,
      title: newAnnounceTitle,
      content: newAnnounceContent,
      date: new Date().toISOString(),
      author: 'Team Principal'
    });
    setNewAnnounceTitle('');
    setNewAnnounceContent('');
    alert('Notification Broadcasted to All Teams!');
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    addTask({
        id: `task-${Date.now()}`,
        title: newTaskTitle,
        description: newTaskDesc,
        assignedToDepartment: newTaskDept,
        status: TaskStatus.NOT_STARTED,
        proofs: [],
        comments: [],
        createdAt: new Date().toISOString()
    });
    setIsTaskModalOpen(false);
    setNewTaskTitle('');
    setNewTaskDesc('');
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !adminComment) return;
    
    addTaskComment(selectedTask.id, {
        id: `c-${Date.now()}`,
        author: 'Team Principal',
        content: adminComment,
        createdAt: new Date().toISOString(),
        isAdmin: true
    });
    
    // Update local state to show comment immediately in modal
    const updatedTask = {
        ...selectedTask,
        comments: [...selectedTask.comments, {
            id: `c-${Date.now()}`,
            author: 'Team Principal',
            content: adminComment,
            createdAt: new Date().toISOString(),
            isAdmin: true
        }]
    };
    setSelectedTask(updatedTask);
    setAdminComment('');
  };

  const StatCard = ({ label, value, icon: Icon, color }: any) => (
    <div className="bg-neutral-900 border-l-4 border-racing-red p-4 md:p-6 flex items-center justify-between shadow-lg">
      <div>
        <p className="text-gray-500 uppercase text-[10px] md:text-xs font-bold tracking-wider">{label}</p>
        <p className="text-2xl md:text-3xl font-black italic">{value}</p>
      </div>
      <Icon className={`text-${color}-500 opacity-80`} size={28} />
    </div>
  );

  return (
    <div className="space-y-6 md:space-y-8 animate-fade-in pb-20 md:pb-0">
      <div className="flex flex-col md:flex-row justify-between md:items-end border-b border-gray-800 pb-4">
        <div>
           <h2 className="text-2xl md:text-3xl font-black italic uppercase tracking-tighter">Pit Wall <span className="text-racing-red">Control</span></h2>
           <p className="text-xs md:text-sm text-gray-400">Team Principal Overview</p>
        </div>
        <div className="mt-4 md:mt-0 flex gap-2">
            <button 
                onClick={() => setIsTaskModalOpen(true)}
                className="bg-white text-black hover:bg-gray-200 px-4 py-2 font-bold uppercase text-xs skew-x-[-10deg] shadow-lg"
            >
                <span className="flex items-center skew-x-[10deg]"><Plus size={16} className="mr-2"/> Assign New Mission</span>
            </button>
        </div>
      </div>

      {/* Pending Access Requests (Alert Banner) */}
      {pendingUsers.length > 0 && (
          <div className="bg-neutral-900 border border-racing-red p-4 shadow-[0_0_15px_rgba(220,0,0,0.3)] animate-pulse">
             <h3 className="text-racing-red font-bold uppercase text-sm mb-3 flex items-center">
                <AlertCircle size={18} className="mr-2"/> Pending Access Requests ({pendingUsers.length})
             </h3>
             <div className="grid gap-2 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {pendingUsers.map(user => (
                   <div key={user.id} className="bg-black p-3 flex justify-between items-center border border-gray-800">
                       <div>
                           <p className="font-bold text-sm text-white">{user.name}</p>
                           <p className="text-[10px] text-gray-500">{user.email}</p>
                           <p className="text-[10px] text-racing-red uppercase font-bold">{user.department}</p>
                       </div>
                       <div className="flex space-x-2">
                           <button 
                             onClick={() => rejectUser(user.id)}
                             className="text-red-500 hover:text-red-400 p-1 bg-red-900/20 rounded"
                             title="Reject"
                           >
                               <XCircle size={20} />
                           </button>
                           <button 
                             onClick={() => approveUser(user.id)}
                             className="text-green-500 hover:text-green-400 p-1 bg-green-900/20 rounded"
                             title="Approve"
                           >
                               <CheckCircle size={20} />
                           </button>
                       </div>
                   </div>
                ))}
             </div>
          </div>
      )}

      {/* Overview Stats */}
      {view === 'dashboard' && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            <StatCard label="Total Tasks" value={totalTasks} icon={Zap} color="white" />
            <StatCard label="Completed" value={completedTasks} icon={CheckCircle} color="emerald" />
            <StatCard label="In Progress" value={inProgressTasks} icon={Clock} color="amber" />
            <StatCard label="Members" value={activeUsers.length} icon={Users} color="blue" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
            {/* Chart */}
            <div className="bg-neutral-900 p-4 md:p-6 shadow-lg border-t-2 border-racing-red">
               <h3 className="text-base md:text-lg font-bold uppercase mb-4 flex items-center"><Activity size={18} className="mr-2 text-racing-red"/> Task Distribution</h3>
               <div className="h-48 md:h-64">
                 <ResponsiveContainer width="100%" height="100%">
                   <PieChart>
                     <Pie
                       data={data}
                       cx="50%"
                       cy="50%"
                       innerRadius={50}
                       outerRadius={70}
                       paddingAngle={5}
                       dataKey="value"
                     >
                       {data.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                       ))}
                     </Pie>
                     <Tooltip 
                       contentStyle={{backgroundColor: '#101010', border: '1px solid #333', borderRadius: '4px'}}
                       itemStyle={{color: '#fff'}}
                     />
                   </PieChart>
                 </ResponsiveContainer>
               </div>
            </div>

            {/* Quick Actions & Recent Activity (Fader) */}
            <div className="bg-neutral-900 p-4 md:p-6 shadow-lg border-t-2 border-racing-red flex flex-col">
               <h3 className="text-base md:text-lg font-bold uppercase mb-4 flex items-center"><Clock size={18} className="mr-2 text-racing-red"/> Recent Activity Feed</h3>
               <div className="flex-1 overflow-y-auto pr-2 space-y-3 min-h-[200px] max-h-[300px]">
                  {tasks.slice(0, 5).map(task => (
                      <div key={task.id} className="border-l-2 border-gray-700 pl-3 py-1 cursor-pointer hover:bg-white/5" onClick={() => setSelectedTask(task)}>
                          <p className="text-sm font-semibold truncate">{task.title}</p>
                          <div className="flex justify-between items-center text-[10px] mt-1">
                              <span className={`px-1.5 py-0.5 rounded ${task.status === TaskStatus.COMPLETED ? 'bg-green-900 text-green-300' : 'bg-gray-800 text-gray-400'}`}>
                                  {task.status}
                              </span>
                              <span className="text-gray-500">{new Date(task.createdAt).toLocaleDateString()}</span>
                          </div>
                      </div>
                  ))}
                  {tasks.length === 0 && <p className="text-gray-500 text-sm">No recent telemetry.</p>}
               </div>
            </div>

            {/* Announcements (Notification System) */}
            <div className="bg-neutral-900 p-4 md:p-6 shadow-lg border-t-2 border-racing-red">
               <h3 className="text-base md:text-lg font-bold uppercase mb-4 flex items-center"><Bell size={18} className="mr-2 text-racing-red"/> Notification System</h3>
               
               <form onSubmit={handlePostAnnouncement} className="space-y-2">
                   <input 
                     type="text" 
                     placeholder="Subject" 
                     className="w-full bg-black border border-gray-700 p-2 text-sm text-white focus:border-racing-red focus:outline-none"
                     value={newAnnounceTitle}
                     onChange={(e) => setNewAnnounceTitle(e.target.value)}
                   />
                   <textarea 
                     placeholder="Message to all departments..." 
                     className="w-full bg-black border border-gray-700 p-2 text-sm text-white focus:border-racing-red focus:outline-none h-24 resize-none"
                     value={newAnnounceContent}
                     onChange={(e) => setNewAnnounceContent(e.target.value)}
                   />
                   <button type="submit" className="w-full bg-white text-black font-black text-xs uppercase py-3 hover:bg-gray-200 skew-x-[-10deg] mt-2">
                       <span className="block skew-x-[10deg]">Broadcast Notification</span>
                   </button>
               </form>
            </div>
          </div>
        </>
      )}

      {/* Members View */}
      {(view === 'members' || view === 'dashboard') && view !== 'dashboard' && (
          <div className="bg-neutral-900 p-4 md:p-6 shadow-lg border-t-2 border-racing-red">
              <h3 className="text-lg font-bold uppercase mb-6">Team Roster</h3>
              <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[600px]">
                      <thead>
                          <tr className="text-gray-500 text-xs uppercase border-b border-gray-800">
                              <th className="p-3">Name</th>
                              <th className="p-3">Role</th>
                              <th className="p-3">Department</th>
                              <th className="p-3">Status</th>
                          </tr>
                      </thead>
                      <tbody className="text-sm">
                          {users.map(u => (
                              <tr key={u.id} className="border-b border-gray-800 hover:bg-black/30">
                                  <td className="p-3 font-bold">{u.name}</td>
                                  <td className="p-3"><span className="bg-gray-800 px-2 py-1 rounded text-xs">{u.role}</span></td>
                                  <td className="p-3">{u.department || 'Management'}</td>
                                  <td className="p-3">
                                    {u.isApproved 
                                        ? <span className="text-green-500 text-xs flex items-center"><Check size={12} className="mr-1"/> Verified</span> 
                                        : <button onClick={() => approveUser(u.id)} className="text-xs bg-racing-red px-2 py-1 rounded hover:bg-red-700">Approve</button>
                                    }
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
          </div>
      )}
      
      {/* Tasks View for Admin */}
      {view === 'tasks' && (
          <div className="bg-neutral-900 p-4 md:p-6 shadow-lg border-t-2 border-racing-red">
              <h3 className="text-lg font-bold uppercase mb-6">Global Task Monitor</h3>
              <div className="grid gap-3 md:gap-4">
                  {tasks.map(task => (
                      <div 
                        key={task.id} 
                        onClick={() => setSelectedTask(task)}
                        className="bg-black/40 p-4 border border-gray-800 flex flex-col md:flex-row justify-between md:items-center cursor-pointer hover:border-racing-red transition-colors"
                      >
                          <div className="mb-2 md:mb-0">
                              <h4 className="font-bold text-white flex items-center">
                                {task.title}
                                {task.comments && task.comments.length > 0 && <MessageSquare size={14} className="ml-2 text-blue-400"/>}
                              </h4>
                              <p className="text-xs text-gray-400">{task.description}</p>
                              <div className="mt-2 flex items-center space-x-2">
                                  <span className="text-[10px] bg-racing-red/20 text-racing-red px-2 py-0.5 rounded border border-racing-red/30 uppercase">{task.assignedToDepartment}</span>
                                  {task.proofs.length > 0 && <span className="text-[10px] text-green-400 flex items-center"><CheckCircle size={10} className="mr-1"/> Proof Uploaded</span>}
                              </div>
                          </div>
                          <div className="text-left md:text-right">
                              <span className={`inline-block px-3 py-1 text-xs font-bold uppercase rounded ${
                                  task.status === TaskStatus.COMPLETED ? 'bg-green-900 text-green-300' :
                                  task.status === TaskStatus.IN_PROGRESS ? 'bg-yellow-900 text-yellow-300' :
                                  'bg-gray-800 text-gray-400'
                              }`}>
                                  {task.status}
                              </span>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      )}

      {/* Admin Create Task Modal */}
      {isTaskModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
              <div className="bg-neutral-900 border-2 border-racing-red p-6 w-full max-w-md shadow-2xl relative">
                  <button 
                    onClick={() => setIsTaskModalOpen(false)}
                    className="absolute top-4 right-4 text-gray-500 hover:text-white"
                  >
                      <X size={24}/>
                  </button>
                  <h3 className="text-xl font-bold uppercase mb-4 text-racing-red">Assign New Mission</h3>
                  <form onSubmit={handleCreateTask} className="space-y-4">
                      <div>
                          <label className="text-[10px] uppercase font-bold text-gray-500">Task Title</label>
                          <input 
                              type="text" 
                              className="w-full bg-black border border-gray-700 p-3 text-white focus:border-racing-red outline-none"
                              required
                              value={newTaskTitle}
                              onChange={e => setNewTaskTitle(e.target.value)}
                          />
                      </div>
                      <div>
                          <label className="text-[10px] uppercase font-bold text-gray-500">Department</label>
                          <select 
                              className="w-full bg-black border border-gray-700 p-3 text-white focus:border-racing-red outline-none appearance-none"
                              value={newTaskDept}
                              onChange={(e) => setNewTaskDept(e.target.value as Department)}
                          >
                              {Object.values(Department).map(dept => (
                                  <option key={dept} value={dept}>{dept}</option>
                              ))}
                          </select>
                      </div>
                      <div>
                          <label className="text-[10px] uppercase font-bold text-gray-500">Description</label>
                          <textarea 
                              className="w-full bg-black border border-gray-700 p-3 text-white h-24 focus:border-racing-red outline-none resize-none"
                              required
                              value={newTaskDesc}
                              onChange={e => setNewTaskDesc(e.target.value)}
                          />
                      </div>
                      <button type="submit" className="w-full bg-racing-red text-white py-3 font-bold uppercase skew-x-[-10deg]">
                          <span className="block skew-x-[10deg]">Transmit Orders</span>
                      </button>
                  </form>
              </div>
          </div>
      )}

      {/* Task Details & Comment Modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
             <div className="bg-neutral-900 border-2 border-racing-red w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl relative">
                 <div className="flex justify-between items-center p-4 border-b border-gray-800 bg-racing-dark">
                     <div>
                         <h3 className="text-lg font-bold uppercase text-white">{selectedTask.title}</h3>
                         <span className="text-xs text-racing-red uppercase font-bold">{selectedTask.assignedToDepartment}</span>
                     </div>
                     <button onClick={() => setSelectedTask(null)}><X size={24}/></button>
                 </div>
                 
                 <div className="p-4 overflow-y-auto flex-1 space-y-6">
                     <div>
                         <h4 className="text-xs font-bold uppercase text-gray-500 mb-1">Description</h4>
                         <p className="text-sm text-gray-300 bg-black/30 p-3 rounded">{selectedTask.description}</p>
                     </div>

                     {/* Proofs Section */}
                     {selectedTask.proofs.length > 0 && (
                         <div>
                             <h4 className="text-xs font-bold uppercase text-gray-500 mb-2">Submitted Proofs</h4>
                             <div className="grid grid-cols-2 gap-2">
                                 {selectedTask.proofs.map((proof, idx) => (
                                     <div key={idx} className="relative group bg-black p-2 border border-gray-700">
                                         <img src={proof.imageUrl} alt="proof" className="w-full h-32 object-cover" />
                                         <p className="text-[10px] text-gray-400 mt-1">{proof.description}</p>
                                         <p className="text-[9px] text-gray-600">{new Date(proof.submittedAt).toLocaleString()}</p>
                                     </div>
                                 ))}
                             </div>
                         </div>
                     )}

                     {/* Comments Section */}
                     <div>
                         <h4 className="text-xs font-bold uppercase text-gray-500 mb-2">Feedback & Comments</h4>
                         <div className="bg-black/50 border border-gray-800 p-4 h-40 overflow-y-auto mb-2 space-y-3">
                             {selectedTask.comments?.length === 0 ? <p className="text-xs text-gray-600 italic">No comments yet.</p> : null}
                             {selectedTask.comments?.map(comment => (
                                 <div key={comment.id} className={`flex flex-col ${comment.isAdmin ? 'items-end' : 'items-start'}`}>
                                     <div className={`max-w-[80%] p-2 rounded text-xs ${comment.isAdmin ? 'bg-racing-red/20 text-white border border-racing-red/30' : 'bg-gray-800 text-gray-300'}`}>
                                         <p className="font-bold text-[10px] mb-1 opacity-70">{comment.author}</p>
                                         {comment.content}
                                     </div>
                                 </div>
                             ))}
                         </div>
                         <form onSubmit={handleSubmitComment} className="flex gap-2">
                             <input 
                               type="text" 
                               placeholder="Add feedback..."
                               className="flex-1 bg-black border border-gray-700 p-2 text-sm focus:border-racing-red outline-none"
                               value={adminComment}
                               onChange={e => setAdminComment(e.target.value)}
                             />
                             <button type="submit" className="bg-white text-black p-2 hover:bg-gray-200">
                                 <Send size={18}/>
                             </button>
                         </form>
                     </div>
                 </div>
             </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;