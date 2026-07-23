interface OrderStatusBadgeProps {
  status: string;
}

const statusStyles: Record<string, string> = {
  Placed: 'bg-blue-100 text-blue-800',
  Confirmed: 'bg-purple-100 text-purple-800',
  Shipped: 'bg-amber-100 text-amber-800',
  Delivered: 'bg-green-100 text-green-800',
  Cancelled: 'bg-red-100 text-red-800',
};

const OrderStatusBadge = ({ status }: OrderStatusBadgeProps) => {
  const style = statusStyles[status] || 'bg-charcoal-100 text-charcoal-600';

  return (
    <span className={`badge ${style}`}>
      {status}
    </span>
  );
};

export default OrderStatusBadge;
