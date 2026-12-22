interface StatCardProps {
  title: string;
  value: string | number;
}

const StatCard = ({ title, value }: StatCardProps) => {
  return (
    <div className="statistics-card">
      <p>{title}</p>

      <h2>{value}</h2>
    </div>
  );
};

export default StatCard;
