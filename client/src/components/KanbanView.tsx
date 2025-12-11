import { useState } from "react";
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface KanbanColumn {
  id: string;
  title: string;
  items: any[];
  color: string;
}

interface KanbanViewProps {
  columns: KanbanColumn[];
  onItemMove?: (itemId: number, newStatus: string) => void;
  renderCard: (item: any) => React.ReactNode;
}

export default function KanbanView({ columns, onItemMove, renderCard }: KanbanViewProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      const activeColumn = columns.find(col => 
        col.items.some(item => item.id.toString() === active.id)
      );
      const overColumn = columns.find(col => col.id === over.id);
      
      if (overColumn && activeColumn && onItemMove) {
        const item = activeColumn.items.find(i => i.id.toString() === active.id);
        if (item) {
          onItemMove(item.id, overColumn.id);
        }
      }
    }
    
    setActiveId(null);
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {columns.map((column) => (
          <div key={column.id} className="flex flex-col">
            <Card className="border-t-4" style={{ borderTopColor: column.color }}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between text-lg">
                  <span>{column.title}</span>
                  <Badge variant="secondary">{column.items.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <SortableContext
                  items={column.items.map(item => item.id.toString())}
                  strategy={verticalListSortingStrategy}
                >
                  {column.items.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                      Aucun élément
                    </div>
                  ) : (
                    column.items.map((item) => (
                      <div key={item.id}>
                        {renderCard(item)}
                      </div>
                    ))
                  )}
                </SortableContext>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>
      
      <DragOverlay>
        {activeId ? (
          <div className="opacity-50">
            {/* Placeholder for dragged item */}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
