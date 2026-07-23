interface OrderStatusBadgeProps {
  status: string;
}

const statusStyles: Record<string, string> = {
  Placed: 'bg-gold-soft/15 text-gold',
  Confirmed: 'bg-gold-soft/10 text-gold-300',
  Shipped: 'bg-gold-soft/20 text-gold',
  Delivered: 'bg-green-900/30 text-green-400 border border-green-800',
  Cancelled: 'bg-red-900/30 text-red-400 border border-red-800',
};

const OrderStatusBadge = ({ status }: OrderStatusBadgeProps) => {
  const style = statusStyles[status] || 'bg-gold-soft/5 text-muted border border-gold-soft';

  return (
    <span className={`badge ${style}`}>
      {status}
    </span>
  );
};

export default OrderStatusBadge;
