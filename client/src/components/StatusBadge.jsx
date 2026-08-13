const STATUS_CLASSES = {
  Pending: 'badge badge-pending',
  Accepted: 'badge badge-accepted',
  'In Progress': 'badge badge-progress',
  Completed: 'badge badge-completed',
  Rejected: 'badge badge-rejected',
  Cancelled: 'badge badge-cancelled',
};

const StatusBadge = ({ status }) => <span className={STATUS_CLASSES[status] || 'badge'}>{status}</span>;

export default StatusBadge;
