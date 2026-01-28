import { useState } from "react";
import { useTickets, useUpdateTicket } from "@/hooks/use-tickets";
import { useUser } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  Loader2, 
  Search, 
  Filter, 
  AlertCircle, 
  Clock, 
  CheckCircle2, 
  ArrowUpDown 
} from "lucide-react";
import { format } from "date-fns";
import { type Ticket } from "@shared/routes";

export default function TicketsPage() {
  const { data: user } = useUser();
  const { data: tickets, isLoading } = useTickets();
  const updateTicketMutation = useUpdateTicket();
  
  const [search, setSearch] = useState("");
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [editForm, setEditForm] = useState<{
    status: "Open" | "In Progress" | "Resolved";
    priority: "Low" | "Medium" | "High";
    resolutionNotes: string;
  }>({
    status: "Open",
    priority: "Low",
    resolutionNotes: "",
  });

  const filteredTickets = tickets?.filter(ticket => {
    const matchesSearch = ticket.title.toLowerCase().includes(search.toLowerCase()) || 
                          ticket.id.toString().includes(search);
    const matchesStatus = statusFilter === "all" || ticket.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleRowClick = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setEditForm({
      status: ticket.status as any,
      priority: ticket.priority as any,
      resolutionNotes: ticket.resolutionNotes || "",
    });
  };

  const handleUpdate = () => {
    if (!selectedTicket) return;
    updateTicketMutation.mutate({
      id: selectedTicket.id,
      ...editForm,
    }, {
      onSuccess: () => setSelectedTicket(null)
    });
  };

  const getPriorityColor = (p: string) => {
    switch (p) {
      case "High": return "bg-red-100 text-red-700 border-red-200";
      case "Medium": return "bg-amber-100 text-amber-700 border-amber-200";
      case "Low": return "bg-green-100 text-green-700 border-green-200";
      default: return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const getStatusIcon = (s: string) => {
    switch (s) {
      case "Open": return <AlertCircle className="w-4 h-4 text-blue-500" />;
      case "In Progress": return <Clock className="w-4 h-4 text-amber-500" />;
      case "Resolved": return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar />
      <main className="flex-1 lg:ml-72 p-8 overflow-y-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-display font-bold text-slate-900">Tickets</h1>
          <p className="text-slate-500 mt-1">
            {user?.role === "admin" ? "Manage and resolve support tickets" : "Track the status of your requests"}
          </p>
        </header>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Toolbar */}
          <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-4 justify-between items-center bg-white">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input 
                placeholder="Search tickets..." 
                className="pl-9 bg-slate-50 border-slate-200" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Filter className="w-4 h-4 text-slate-400" />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="Open">Open</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Table */}
          {isLoading ? (
            <div className="p-12 flex justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow>
                    <TableHead className="w-[80px]">ID</TableHead>
                    <TableHead className="w-[400px]">Title</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead className="text-right">Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTickets?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-32 text-center text-slate-500">
                        No tickets found matching your criteria.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredTickets?.map((ticket) => (
                      <TableRow 
                        key={ticket.id} 
                        className="cursor-pointer hover:bg-slate-50 transition-colors"
                        onClick={() => handleRowClick(ticket)}
                      >
                        <TableCell className="font-mono text-slate-500">#{ticket.id}</TableCell>
                        <TableCell className="font-medium text-slate-900">
                          {ticket.title}
                          <div className="md:hidden text-xs text-slate-500 mt-1 truncate w-40">
                            {ticket.description}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(ticket.status)}
                            <span className="text-sm text-slate-700">{ticket.status}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getPriorityColor(ticket.priority)}>
                            {ticket.priority}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right text-slate-500 text-sm">
                          {format(new Date(ticket.createdAt), "MMM d, yyyy")}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </main>

      {/* Ticket Details Dialog */}
      <Dialog open={!!selectedTicket} onOpenChange={(open) => !open && setSelectedTicket(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <div className="flex items-center justify-between mr-8">
              <DialogTitle className="text-xl font-display">Ticket #{selectedTicket?.id}</DialogTitle>
              <Badge variant="outline" className={selectedTicket ? getPriorityColor(selectedTicket.priority) : ""}>
                {selectedTicket?.priority} Priority
              </Badge>
            </div>
            <DialogDescription className="text-base mt-2">
              Created on {selectedTicket && format(new Date(selectedTicket.createdAt), "PPP p")}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Subject</h3>
              <p className="text-lg font-medium text-slate-800">{selectedTicket?.title}</p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Description</h3>
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 text-slate-700 leading-relaxed whitespace-pre-wrap">
                {selectedTicket?.description}
              </div>
            </div>

            {/* Admin Controls */}
            {user?.role === "admin" && (
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Status</label>
                    <Select 
                      value={editForm.status} 
                      onValueChange={(v: any) => setEditForm(prev => ({ ...prev, status: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Open">Open</SelectItem>
                        <SelectItem value="In Progress">In Progress</SelectItem>
                        <SelectItem value="Resolved">Resolved</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Priority</label>
                    <Select 
                      value={editForm.priority} 
                      onValueChange={(v: any) => setEditForm(prev => ({ ...prev, priority: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Resolution Notes</label>
                  <Textarea 
                    placeholder="Add notes about the resolution..."
                    value={editForm.resolutionNotes}
                    onChange={(e) => setEditForm(prev => ({ ...prev, resolutionNotes: e.target.value }))}
                    className="min-h-[100px]"
                  />
                </div>
              </div>
            )}

            {/* Read-only notes for user if they exist */}
            {user?.role !== "admin" && selectedTicket?.resolutionNotes && (
              <div className="space-y-2 pt-4 border-t border-slate-100">
                <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Resolution Notes</h3>
                <div className="bg-green-50 p-4 rounded-lg border border-green-100 text-slate-800">
                  {selectedTicket.resolutionNotes}
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedTicket(null)}>Close</Button>
            {user?.role === "admin" && (
              <Button onClick={handleUpdate} disabled={updateTicketMutation.isPending}>
                {updateTicketMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  "Save Changes"
                )}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
