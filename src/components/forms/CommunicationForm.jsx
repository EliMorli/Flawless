import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function CommunicationForm({ onSubmit, onCancel, initialData }) {
  const commData = initialData || {};
  
  const [formData, setFormData] = useState({
    project_id: commData.project_id || '',
    client_id: commData.client_id || '',
    sender: commData.sender || '',
    receiver: commData.receiver || '',
    type: commData.type || 'Call',
    timestamp: commData.timestamp ? new Date(commData.timestamp).toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16),
    summary: commData.summary || '',
    follow_up_required: commData.follow_up_required || false,
    follow_up_date: commData.follow_up_date || '',
    attachment_url: commData.attachment_url || '',
  });

  const [senderType, setSenderType] = useState(
    commData.sender === 'Office' || commData.sender === '' ? 'office' : 
    commData.sender ? 'custom' : 'office'
  );
  const [receiverType, setReceiverType] = useState(
    commData.receiver === 'Office' || commData.receiver === '' ? 'office' : 
    commData.receiver ? 'custom' : 'client'
  );

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    initialData: [],
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
    initialData: [],
  });

  const handleSenderTypeChange = (type) => {
    setSenderType(type);
    if (type === 'office') {
      setFormData({...formData, sender: 'Office'});
    } else if (type === 'client') {
      setFormData({...formData, sender: ''});
    } else {
      setFormData({...formData, sender: ''});
    }
  };

  const handleReceiverTypeChange = (type) => {
    setReceiverType(type);
    if (type === 'office') {
      setFormData({...formData, receiver: 'Office'});
    } else if (type === 'client') {
      setFormData({...formData, receiver: ''});
    } else {
      setFormData({...formData, receiver: ''});
    }
  };

  const handleSenderClientChange = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    const clientName = client?.client_type === 'Company' ? client.company_name : client?.contact_name;
    setFormData({...formData, sender: clientName, client_id: clientId});
  };

  const handleReceiverClientChange = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    const clientName = client?.client_type === 'Company' ? client.company_name : client?.contact_name;
    setFormData({...formData, receiver: clientName, client_id: clientId});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      timestamp: new Date(formData.timestamp).toISOString(),
    });
  };

  const isEditing = !!(commData && commData.id);

  return (
    <form onSubmit={handleSubmit} className="clay-shadow bg-white/60 rounded-[24px] p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-800">
          {isEditing ? 'Edit Communication' : 'Log Communication'}
        </h3>
        <button 
          type="button"
          onClick={onCancel}
          className="clay-shadow-sm bg-white/80 rounded-[14px] p-2 hover:bg-[#FFE8F0] transition-colors"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Type *</Label>
            <Select value={formData.type} onValueChange={(value) => setFormData({...formData, type: value})}>
              <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Call", "Text", "Email", "Meeting", "Note"].map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Date & Time *</Label>
            <Input
              type="datetime-local"
              value={formData.timestamp}
              onChange={(e) => setFormData({...formData, timestamp: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
              required
            />
          </div>
        </div>

        {/* From Section */}
        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">From *</Label>
          <div className="space-y-2">
            <Select value={senderType} onValueChange={handleSenderTypeChange}>
              <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="office">Office</SelectItem>
                <SelectItem value="client">Client</SelectItem>
                <SelectItem value="custom">Other (Custom)</SelectItem>
              </SelectContent>
            </Select>
            
            {senderType === 'client' && (
              <Select value={formData.client_id} onValueChange={handleSenderClientChange}>
                <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
                  <SelectValue placeholder="Select client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map(client => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.client_type === 'Company' ? client.company_name : client.contact_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            
            {senderType === 'custom' && (
              <Input
                value={formData.sender}
                onChange={(e) => setFormData({...formData, sender: e.target.value})}
                className="clay-inset rounded-[16px] border-0 bg-white/50"
                placeholder="Enter sender name"
                required
              />
            )}
          </div>
        </div>

        {/* To Section */}
        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">To *</Label>
          <div className="space-y-2">
            <Select value={receiverType} onValueChange={handleReceiverTypeChange}>
              <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="office">Office</SelectItem>
                <SelectItem value="client">Client</SelectItem>
                <SelectItem value="custom">Other (Custom)</SelectItem>
              </SelectContent>
            </Select>
            
            {receiverType === 'client' && (
              <Select 
                value={formData.client_id} 
                onValueChange={handleReceiverClientChange}
              >
                <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
                  <SelectValue placeholder="Select client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map(client => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.client_type === 'Company' ? client.company_name : client.contact_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            
            {receiverType === 'custom' && (
              <Input
                value={formData.receiver}
                onChange={(e) => setFormData({...formData, receiver: e.target.value})}
                className="clay-inset rounded-[16px] border-0 bg-white/50"
                placeholder="Enter receiver name"
                required
              />
            )}
          </div>
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Summary *</Label>
          <Textarea
            value={formData.summary}
            onChange={(e) => setFormData({...formData, summary: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50 min-h-[100px]"
            placeholder="What was discussed or communicated..."
            required
          />
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Related Project (Optional)</Label>
          <Select value={formData.project_id} onValueChange={(value) => setFormData({...formData, project_id: value})}>
            <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
              <SelectValue placeholder="Select project" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={null}>No Project</SelectItem>
              {projects.map(project => (
                <SelectItem key={project.id} value={project.id}>
                  {project.project_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center space-x-2 clay-inset bg-white/30 rounded-[16px] p-4">
          <Checkbox 
            id="follow_up_required"
            checked={formData.follow_up_required}
            onCheckedChange={(checked) => setFormData({...formData, follow_up_required: checked})}
          />
          <Label htmlFor="follow_up_required" className="text-sm font-semibold text-gray-700 cursor-pointer">
            Follow-up Required
          </Label>
        </div>

        {formData.follow_up_required && (
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Follow-up Date</Label>
            <Input
              type="date"
              value={formData.follow_up_date}
              onChange={(e) => setFormData({...formData, follow_up_date: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
            />
          </div>
        )}

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Attachment URL</Label>
          <Input
            value={formData.attachment_url}
            onChange={(e) => setFormData({...formData, attachment_url: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50"
            placeholder="https://..."
          />
        </div>

        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            onClick={onCancel}
            variant="outline"
            className="flex-1 clay-button rounded-[16px] border-0 bg-white/60 hover:bg-white/80"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="flex-1 clay-button rounded-[16px] border-0 bg-[#D4E9F7] hover:bg-[#C4D9E7] text-gray-800 font-semibold"
          >
            {isEditing ? 'Update Communication' : 'Log Communication'}
          </Button>
        </div>
      </div>
    </form>
  );
}