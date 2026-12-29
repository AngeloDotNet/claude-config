namespace Api;

public class OrderStore
{
    private readonly Lock _gate = new();
    private readonly List<OrderResponse> _orders = [];
    private readonly Dictionary<long, int> _versions = [];
    private long _nextId = 1;

    public OrderStore()
    {
        for (var i = 0; i < 5000; i++)
        {
            Add($"Customer {i}", i % 300);
        }
    }

    public OrderResponse Add(string customer, decimal amount)
    {
        lock (_gate)
        {
            var order = new OrderResponse(_nextId++, customer, OrderStatus.New, DateTime.Now, amount);
            _orders.Add(order);
            _versions[order.Id] = 1;
            return order;
        }
    }

    public IReadOnlyList<OrderResponse> All()
    {
        lock (_gate)
        {
            return [.. _orders];
        }
    }

    public OrderResponse? Find(long id)
    {
        lock (_gate)
        {
            return _orders.Find(o => o.Id == id);
        }
    }

    public bool Exists(string customer, decimal amount)
    {
        lock (_gate)
        {
            return _orders.Exists(o => o.Customer == customer && o.TotalAmount == amount);
        }
    }

    public int Version(long id)
    {
        lock (_gate)
        {
            return _versions.GetValueOrDefault(id);
        }
    }

    public OrderResponse Update(OrderResponse order, string customer, decimal amount)
    {
        lock (_gate)
        {
            var updated = order with { Customer = customer, TotalAmount = amount };
            _orders[_orders.FindIndex(o => o.Id == order.Id)] = updated;
            _versions[order.Id]++;
            return updated;
        }
    }

    public bool Remove(long id)
    {
        lock (_gate)
        {
            return _orders.RemoveAll(o => o.Id == id) > 0;
        }
    }
}
