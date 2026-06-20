import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/formatCurrency';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Plus, Edit2, Trash2, Tags, Coffee, Home, Car, Utensils, Zap, ShoppingBag, HeartPulse } from 'lucide-react';

const AVAILABLE_ICONS = [
  { name: 'Tags', icon: Tags },
  { name: 'Coffee', icon: Coffee },
  { name: 'Home', icon: Home },
  { name: 'Car', icon: Car },
  { name: 'Utensils', icon: Utensils },
  { name: 'Zap', icon: Zap },
  { name: 'ShoppingBag', icon: ShoppingBag },
  { name: 'HeartPulse', icon: HeartPulse }
];

const AVAILABLE_COLORS = [
  '#3B9797', '#FDB5CE', '#D85A30', '#132440', '#16476A', '#eab308', '#8b5cf6', '#ec4899'
];

export default function Categories() {
  const { categories, transactions, currency, addCategory, updateCategory, deleteCategory } = useAppContext();
  const { toast } = useToast();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    icon: 'Tags',
    color: '#3B9797'
  });

  const getCategorySpend = (categoryId) => {
    return transactions
      .filter(t => t.type === 'expense' && t.categoryId === categoryId)
      .reduce((acc, t) => acc + t.amount, 0);
  };

  const handleEdit = (category) => {
    setSelectedCategory(category);
    setFormData({
      name: category.name,
      icon: category.icon || 'Tags',
      color: category.color || '#3B9797'
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this category? This will not delete past transactions.')) {
      deleteCategory(id);
      toast({ title: 'Category deleted', type: 'success' });
    }
  };

  const handleOpenNew = () => {
    setSelectedCategory(null);
    setFormData({ name: '', icon: 'Tags', color: '#3B9797' });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedCategory) {
      updateCategory(selectedCategory.id, formData);
      toast({ title: 'Category updated', type: 'success' });
    } else {
      addCategory(formData);
      toast({ title: 'Category created', type: 'success' });
    }
    setIsModalOpen(false);
  };

  const renderIcon = (iconName, props = {}) => {
    const IconObj = AVAILABLE_ICONS.find(i => i.name === iconName)?.icon || Tags;
    return <IconObj {...props} />;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-textPrimary">Categories</h1>
          <p className="text-sm text-textSecondary">Organize and track your spending by custom categories.</p>
        </div>
        <Button onClick={handleOpenNew} className="gap-2">
          <Plus className="w-4 h-4" /> Add Category
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {categories.map(category => {
          const spend = getCategorySpend(category.id);
          return (
            <Card key={category.id} className="group hover:shadow-md transition-all overflow-hidden border-t-4" style={{ borderTopColor: category.color || '#ccc' }}>
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div 
                      className="p-2.5 rounded-lg text-white" 
                      style={{ backgroundColor: category.color || '#ccc' }}
                    >
                      {renderIcon(category.icon, { className: "w-5 h-5" })}
                    </div>
                    <h3 className="font-semibold text-textPrimary">{category.name}</h3>
                  </div>
                  <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleEdit(category)} className="p-1.5 text-textSecondary hover:text-primary transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(category.id)} className="p-1.5 text-textSecondary hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <div className="text-xs text-textSecondary mb-1">Total Spent</div>
                  <div className="text-xl font-bold font-mono text-textPrimary">
                    {formatCurrency(spend, currency)}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title={selectedCategory ? "Edit Category" : "Add New Category"}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Category Name"
            placeholder="e.g. Travel, Entertainment"
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
            required
          />
          
          <div className="space-y-3">
            <label className="block text-sm font-medium text-textPrimary">Icon</label>
            <div className="grid grid-cols-4 gap-3">
              {AVAILABLE_ICONS.map((item) => {
                const Icon = item.icon;
                const isSelected = formData.icon === item.name;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setFormData({ ...formData, icon: item.name })}
                    className={`flex justify-center items-center p-3 rounded-xl border transition-all ${
                      isSelected 
                        ? 'border-primary bg-primary/10 text-primary' 
                        : 'border-border text-textSecondary hover:bg-secondary/10 hover:text-textPrimary'
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-textPrimary">Color</label>
            <div className="flex flex-wrap gap-3">
              {AVAILABLE_COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setFormData({ ...formData, color })}
                  className={`w-8 h-8 rounded-full transition-transform ${formData.color === color ? 'scale-125 ring-2 ring-offset-2 ring-border' : ''}`}
                  style={{ backgroundColor: color }}
                  aria-label={`Select color ${color}`}
                />
              ))}
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-border mt-6">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">{selectedCategory ? 'Save Changes' : 'Create Category'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
