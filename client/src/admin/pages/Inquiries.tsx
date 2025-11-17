import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { 
  Search,
  Inbox
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Inquiry {
  id: number;
  name: string;
  email: string;
  phone: string;
  country: string;
  requirements: string;
  inquiry_type: 'buyer' | 'manufacturer' | 'contact';
  type_label: string;
  created_at: string;
  contact_person?: string;
  company_name?: string;
  product_category?: string;
  quantity?: string;
  production_capacity?: string;
  source_page?: string;
}

export const Inquiries = () => {
  const navigate = useNavigate();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInquiries();
  }, [filterType]);

  const loadInquiries = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/server/inquiries-admin.php?filter=${filterType}`, {
        credentials: 'include'
      });
      
      const result = await response.json();
      
      if (result.success) {
        setInquiries(result.data);
      } else {
        toast.error('Failed to load inquiries');
      }
    } catch (error) {
      toast.error('Error loading inquiries');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredInquiries = inquiries.filter(inquiry => {
    const searchLower = searchQuery.toLowerCase();
    const name = inquiry.name?.toLowerCase() || '';
    const email = inquiry.email?.toLowerCase() || '';
    const phone = inquiry.phone?.toLowerCase() || '';
    const typeLabel = inquiry.type_label?.toLowerCase() || '';
    
    return name.includes(searchLower) || 
           email.includes(searchLower) || 
           phone.includes(searchLower) || 
           typeLabel.includes(searchLower);
  });

  const handleInquiryClick = (inquiry: Inquiry) => {
    navigate(`/admin/inquiries/${inquiry.id}?type=${inquiry.inquiry_type}`);
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Inquiries</h1>
        <p className="text-gray-500 mt-1">Manage all customer inquiries and submissions</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>

          <SelectContent className="bg-white">
            <SelectItem value="all">All Inquiries</SelectItem>
            <SelectItem value="buyer">Buyer Inquiry</SelectItem>
            <SelectItem value="manufacturer">Manufacturer Inquiry</SelectItem>
            <SelectItem value="contact">Contact Inquiry</SelectItem>
          </SelectContent>
        </Select>


        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            type="text"
            placeholder="Search by name, email, phone, or type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {filteredInquiries.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <Inbox className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Inquiries Found</h3>
              <p className="text-gray-500">
                {searchQuery ? 'Try adjusting your search terms' : 'No inquiries have been submitted yet'}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-200">
              {filteredInquiries.map((inquiry) => (
                <div
                  key={`${inquiry.inquiry_type}-${inquiry.id}`}
                  onClick={() => handleInquiryClick(inquiry)}
                  className="flex items-center justify-between p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{inquiry.name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      inquiry.inquiry_type === 'buyer' 
                        ? 'bg-blue-100 text-blue-700'
                        : inquiry.inquiry_type === 'manufacturer'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-purple-100 text-purple-700'
                    }`}>
                      {inquiry.type_label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="text-sm text-gray-500 text-center">
        Showing {filteredInquiries.length} of {inquiries.length} inquiries
      </div>
    </div>
  );
};
