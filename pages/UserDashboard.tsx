import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { Task, TaskStatus } from '../types';
import { generateAIResponse } from '../services/geminiService';
import { Camera, Send, MessageSquare, CheckSquare, Clock, UploadCloud, ChevronDown, Zap, Plus, X } from 'lucide-react';

interface UserDashboardProps {
  view?: 'dashboard' | 'tasks' | 'team';
}

const UserDashboard: React.FC<UserDashboardProps> = ({ view = 'dashboard' }) => {
  const { user } = useAuth();
  const { tasks, updateTaskStatus, submitTaskProof, users, announcements, addTask } = useData();
  
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [proofDesc, setProofDesc] = useState('');
  const [proofImage, setProofImage] = useState<string>('');
  
  // AI State
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  // New Task State
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');

  const myDeptTasks = tasks.filter(t => t.assignedToDepartment === user?.department);
  const myPendingTasks = myDeptTasks.filter(t => t.status !== TaskStatus.COMPLETED);

  const handleStatusChange = (taskId: string, newStatus: string) => {
    updateTaskStatus(taskId, newStatus as TaskStatus);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const submitProof = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !proofImage) return;

    submitTaskProof(selectedTask.id, {
      imageUrl: proofImage,
      description: proofDesc,
      submittedAt: new Date().toISOString(),
      submittedBy: user?.id || 'unknown'
    });
    
    // Auto move to Pending Review if user submits proof
    if(selectedTask.status !== TaskStatus.COMPLETED) {
        updateTaskStatus(selectedTask.id, TaskStatus.PENDING);
    }

    setSelectedTask(null);
    setProofImage('');
    setProofDesc('');
    alert('Proof Submitted to Pit Wall!');
  };

  const handleAIChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt) return;

    setIsThinking(true);
    setAiResponse('');
    
    const response = await generateAIResponse(aiPrompt, `User is a ${user?.department} engineer.`);
    
    setAiResponse(response);
    setIsThinking(false);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (user?.department) {
        addTask({
            id: `task-${Date.now()}`,
            title: newTaskTitle,
            description: newTaskDesc,
            assignedToDepartment: user.department,
            status: TaskStatus.NOT_STARTED,
            proofs: [],
            comments: [],
            createdAt: new Date().toISOString()
        });
        setIsTaskModalOpen(false);
        setNewTaskTitle('');
        setNewTaskDesc('');
    }
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-fade-in relative pb-20 md:pb-0">
      {/* Header */}
      <div className="flex justify-between items-end border-b border-gray-800 pb-4 sticky top-0 bg-racing-black/95 z-10 backdrop-blur pt-2">
        <div>
           <h2 className="text-2xl md:text-3xl font-black italic uppercase tracking-tighter">My <span className="text-racing-red">Cockpit</span></h2>
           <p className="text-gray-400 font-mono text-[10px] md:text-sm">{user?.department?.toUpperCase()} DIVISION</p>
        </div>
        <button 
            onClick={() => setIsTaskModalOpen(true)}
            className="bg-white text-black hover:bg-gray-200 px-3 py-1.5 md:px-4 md:py-2 font-bold uppercase text-xs md:text-sm skew-x-[-10deg] transition-all shadow-lg active:scale-95"
        >
            <span className="flex items-center skew-x-[10deg]"><Plus size={16} className="mr-1 md:mr-2"/> New Task</span>
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        
        {/* Left Column: Tasks */}
        {(view === 'dashboard' || view === 'tasks') && (
            <div className="lg:col-span-2 space-y-6">
                {/* Active Tasks */}
                <div className="bg-neutral-900 border-t-2 border-racing-red p-4 md:p-6 shadow-xl">
                    <h3 className="text-lg md:text-xl font-bold uppercase mb-4 flex items-center">
                        <CheckSquare className="mr-2 text-racing-red" /> Mission Objectives
                    </h3>
                    
                    <div className="space-y-4">
                        {myDeptTasks.length === 0 ? (
                            <p className="text-gray-500 italic text-sm">No tasks assigned to your department.</p>
                        ) : (
                            myDeptTasks.map(task => (
                                <div key={task.id} className="bg-black/40 border border-gray-800 p-4 transition-all hover:border-gray-600 rounded">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="font-bold text-base md:text-lg leading-tight mr-2">{task.title}</h4>
                                        <select 
                                            className={`text-[10px] md:text-xs font-bold uppercase px-2 py-1 rounded cursor-pointer outline-none appearance-none text-center min-w-[80px] ${
                                                task.status === TaskStatus.COMPLETED ? 'bg-green-900 text-green-300' :
                                                task.status === TaskStatus.IN_PROGRESS ? 'bg-yellow-900 text-yellow-300' :
                                                'bg-gray-800 text-gray-400'
                                            }`}
                                            value={task.status}
                                            onChange={(e) => handleStatusChange(task.id, e.target.value)}
                                        >
                                            {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                    </div>
                                    <p className="text-gray-400 text-xs md:text-sm mb-4 line-clamp-2">{task.description}</p>

                                    {/* Admin Comments Snippet */}
                                    {task.comments && task.comments.length > 0 && (
                                        <div className="bg-racing-red/10 border-l-2 border-racing-red p-2 mb-3 rounded-r">
                                            <div className="flex items-center text-racing-red text-[10px] font-bold uppercase mb-1">
                                                <MessageSquare size={10} className="mr-1"/> New Comment
                                            </div>
                                            <p className="text-xs text-white italic">"{task.comments[task.comments.length - 1].content}"</p>
                                        </div>
                                    )}
                                    
                                    <div className="flex justify-between items-center mt-2">
                                        <div className="text-[10px] text-gray-600 font-mono">ID: {task.id.slice(-6)}</div>
                                        <button 
                                            onClick={() => setSelectedTask(task)}
                                            className="text-xs text-racing-red hover:text-white font-bold uppercase flex items-center bg-racing-red/10 px-3 py-1 rounded-full"
                                        >
                                            <Camera size={14} className="mr-1" /> Submit Proof
                                        </button>
                                    </div>
                                    
                                    {task.proofs.length > 0 && (
                                        <div className="mt-4 pt-2 border-t border-gray-800">
                                            <p className="text-[10px] text-gray-500 uppercase mb-2">Submitted Proofs</p>
                                            <div className="flex gap-2 overflow-x-auto pb-1">
                                                {task.proofs.map((proof, idx) => (
                                                    <div key={idx} className="relative group">
                                                        <img src={proof.imageUrl} alt="proof" className="w-16 h-16 object-cover rounded border border-gray-700" />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        )}

        {/* Right Column: AI & Info */}
        <div className="space-y-6 md:space-y-8">
            
            {/* AI Engineer (Always Visible on Dashboard) */}
            {view === 'dashboard' && (
                <div className="bg-neutral-900 border-t-2 border-racing-red p-4 md:p-6 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-2 opacity-10 pointer-events-none">
                        <Zap size={80} />
                    </div>
                    <h3 className="text-lg md:text-xl font-bold uppercase mb-4 flex items-center">
                        <Zap className="mr-2 text-yellow-500" /> AI Race Engineer
                    </h3>
                    <div className="bg-black/50 p-3 rounded h-48 md:h-64 overflow-y-auto mb-4 border border-gray-800 text-xs md:text-sm">
                        {aiResponse ? (
                            <p className="whitespace-pre-line leading-relaxed">{aiResponse}</p>
                        ) : (
                            <p className="text-gray-500 italic">"Radio check. I'm listening. Ask me about mechanics, physics, or data analysis..."</p>
                        )}
                        {isThinking && <p className="text-yellow-500 animate-pulse mt-2">Computing telemetry...</p>}
                    </div>
                    <form onSubmit={handleAIChat} className="flex gap-2">
                        <input 
                            type="text" 
                            value={aiPrompt}
                            onChange={(e) => setAiPrompt(e.target.value)}
                            placeholder="Ask technical question..."
                            className="flex-1 bg-black border border-gray-700 p-2 text-sm focus:border-racing-red focus:outline-none"
                        />
                        <button type="submit" className="bg-racing-red p-2 hover:bg-red-700 text-white flex-shrink-0">
                            <Send size={18} />
                        </button>
                    </form>
                </div>
            )}

            {/* Announcements */}
            {view === 'dashboard' && (
                <div className="bg-neutral-900 border-t-2 border-racing-red p-4 md:p-6 shadow-xl">
                    <h3 className="text-lg font-bold uppercase mb-4 flex items-center">
                        <Clock className="mr-2 text-racing-red" /> Briefings
                    </h3>
                    <div className="space-y-3">
                        {announcements.slice(0, 3).map(ann => (
                            <div key={ann.id} className="bg-black/20 p-3 border-l-2 border-gray-700">
                                <p className="font-bold text-sm text-racing-red">{ann.title}</p>
                                <p className="text-xs text-gray-400 line-clamp-2">{ann.content}</p>
                                <p className="text-[10px] text-gray-600 mt-1 text-right">{new Date(ann.date).toLocaleDateString()}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            
            {/* Team List Snippet */}
            {(view === 'dashboard' || view === 'team') && (
                <div className="bg-neutral-900 border-t-2 border-racing-red p-4 md:p-6 shadow-xl">
                    <h3 className="text-lg font-bold uppercase mb-4">My Crew</h3>
                    <ul className="text-sm space-y-3">
                        {users.filter(u => u.department === user?.department).map(mate => (
                            <li key={mate.id} className="flex items-center text-gray-300 border-b border-gray-800 pb-2">
                                <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center mr-3 font-bold text-xs">
                                    {mate.name.charAt(0)}
                                </div>
                                <div>
                                    <p className="font-bold">{mate.name} {mate.id === user?.id && '(You)'}</p>
                                    <p className="text-[10px] text-gray-500 uppercase">{mate.role}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
      </div>

      {/* Task Creation Modal */}
      {isTaskModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/80 backdrop-blur-sm sm:p-4">
              <div className="bg-neutral-900 border-t-4 md:border-l-4 border-racing-red p-6 w-full max-w-md animate-fade-in rounded-t-xl md:rounded-none">
                  <div className="flex justify-between items-center mb-4">
                      <h3 className="text-xl font-bold uppercase">Initialize New Task</h3>
                      <button onClick={() => setIsTaskModalOpen(false)}><X size={20}/></button>
                  </div>
                  <form onSubmit={handleCreateTask} className="space-y-4">
                      <input 
                          type="text" 
                          placeholder="Task Title"
                          className="w-full bg-black border border-gray-700 p-3 text-white focus:border-racing-red outline-none"
                          required
                          value={newTaskTitle}
                          onChange={e => setNewTaskTitle(e.target.value)}
                      />
                      <textarea 
                          placeholder="Description"
                          className="w-full bg-black border border-gray-700 p-3 text-white h-24 focus:border-racing-red outline-none resize-none"
                          required
                          value={newTaskDesc}
                          onChange={e => setNewTaskDesc(e.target.value)}
                      />
                      <button type="submit" className="w-full bg-racing-red text-white py-3 font-bold uppercase skew-x-[-10deg]">
                          <span className="block skew-x-[10deg]">Create Mission</span>
                      </button>
                  </form>
              </div>
          </div>
      )}

      {/* Proof Submission Modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
          <div className="bg-neutral-900 border-2 border-racing-red p-0 w-full max-w-md shadow-2xl relative overflow-hidden rounded-lg">
             <div className="bg-racing-dark p-4 flex justify-between items-center">
                 <h3 className="text-lg font-bold uppercase">Submit Proof</h3>
                 <button onClick={() => { setSelectedTask(null); setProofImage(''); }}><X size={20}/></button>
             </div>
             
             <div className="p-6">
                <p className="text-xs text-gray-400 mb-4 uppercase tracking-wider">Task: {selectedTask.title}</p>
                
                <form onSubmit={submitProof} className="space-y-4">
                  <div>
                      <div className="relative aspect-video border-2 border-dashed border-gray-700 bg-black/50 hover:border-racing-red transition-colors cursor-pointer rounded flex flex-col items-center justify-center overflow-hidden">
                        <input 
                          type="file" 
                          accept="image/*" 
                          capture="environment"
                          className="absolute inset-0 w-full h-full opacity-0 z-10 cursor-pointer"
                          onChange={handleFileChange}
                          required
                        />
                        {proofImage ? (
                          <img src={proofImage} alt="Preview" className="w-full h-full object-contain" />
                        ) : (
                          <div className="flex flex-col items-center text-gray-500">
                            <Camera size={32} className="mb-2 text-racing-red"/>
                            <span className="text-xs font-bold uppercase">Tap to Capture</span>
                          </div>
                        )}
                      </div>
                  </div>
                  
                  <div>
                    <textarea 
                        className="w-full bg-black border border-gray-700 p-3 text-white focus:border-racing-red focus:outline-none h-20 text-sm"
                        placeholder="Description of work done..."
                        value={proofDesc}
                        onChange={(e) => setProofDesc(e.target.value)}
                        required
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="w-full bg-racing-red hover:bg-red-700 text-white py-3 font-bold uppercase text-sm tracking-wider"
                  >
                    Transmit Data
                  </button>
                </form>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;