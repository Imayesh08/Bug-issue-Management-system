import { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { motion } from 'framer-motion';
import { GripVertical, Plus } from 'lucide-react';
import { KANBAN_DATA } from '../../utils/dummyData';
import { priorityColor, priorityDot, capitalize } from '../../utils/helpers';
import Avatar from '../../components/ui/Avatar';

const COL_ACCENT = { todo:'border-t-zinc-400', 'in-progress':'border-t-primary-500', done:'border-t-emerald-500' };
const COL_COUNT  = { todo:'bg-zinc-100 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300', 'in-progress':'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400', done:'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' };

export default function Kanban() {
  const [columns, setColumns] = useState(KANBAN_DATA);

  const onDragEnd = ({ source:s, destination:d }) => {
    if (!d) return;
    if (s.droppableId===d.droppableId && s.index===d.index) return;
    const src = columns[s.droppableId], dst = columns[d.droppableId];
    const si = [...src.items]; const [moved] = si.splice(s.index,1);
    if (s.droppableId===d.droppableId) { si.splice(d.index,0,moved); setColumns(p=>({...p,[s.droppableId]:{...src,items:si}})); }
    else { const di=[...dst.items]; di.splice(d.index,0,moved); setColumns(p=>({...p,[s.droppableId]:{...src,items:si},[d.droppableId]:{...dst,items:di}})); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Sprint Board</h1>
        <p className="text-zinc-500 text-sm mt-0.5">Drag and drop bugs across columns</p>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4 md:grid md:grid-cols-3 md:overflow-visible">
          {Object.values(columns).map(col=>(
            <div key={col.id} className={`flex flex-col min-w-[300px] md:min-w-0 shrink-0 md:shrink bg-white dark:bg-surface-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 border-t-4 ${COL_ACCENT[col.id]} shadow-card overflow-hidden`}>
              {/* Column header */}
              <div className="flex items-center justify-between px-4 py-3.5 border-b border-zinc-100 dark:border-zinc-800">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-sm text-zinc-900 dark:text-white">{col.title}</h3>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${COL_COUNT[col.id]}`}>{col.items.length}</span>
                </div>
                <button className="btn-ghost p-1 text-zinc-400"><Plus size={14}/></button>
              </div>

              <Droppable droppableId={col.id}>
                {(provided, snapshot)=>(
                  <div ref={provided.innerRef} {...provided.droppableProps}
                    className={`flex-1 min-h-[200px] p-3 space-y-2.5 transition-colors ${snapshot.isDraggingOver?'bg-primary-50/50 dark:bg-primary-900/5':''}`}>
                    {col.items.map((item,index)=>(
                      <Draggable key={item.id} draggableId={item.id} index={index}>
                        {(provided, snapshot)=>(
                          <motion.div ref={provided.innerRef} {...provided.draggableProps}
                            initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}}
                            whileHover={{y:-1}}
                            className={`bg-white dark:bg-zinc-800 rounded-xl p-3.5 border border-zinc-100 dark:border-zinc-700 shadow-sm ${snapshot.isDragging?'shadow-card-lg rotate-1 border-primary-200 dark:border-primary-700':''} transition-shadow`}>
                            <div className="flex items-start gap-2">
                              <div {...provided.dragHandleProps} className="mt-0.5 text-zinc-300 hover:text-zinc-500 cursor-grab active:cursor-grabbing shrink-0">
                                <GripVertical size={14}/>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-zinc-900 dark:text-white leading-snug">{item.title}</p>
                                <div className="flex items-center justify-between mt-2.5">
                                  <div className="flex items-center gap-1.5">
                                    <div className={`w-2 h-2 rounded-full ${priorityDot[item.priority]}`}/>
                                    <span className={`badge text-[10px] ${priorityColor[item.priority]}`}>{capitalize(item.priority)}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <Avatar name={item.assignee} size="xs"/>
                                    <span className="text-[10px] text-zinc-400 truncate max-w-[60px]">{item.assignee}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                    {col.items.length===0&&(
                      <div className="flex items-center justify-center h-20 border-2 border-dashed border-zinc-200 dark:border-zinc-700 rounded-xl">
                        <p className="text-xs text-zinc-400">Drop here</p>
                      </div>
                    )}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}
