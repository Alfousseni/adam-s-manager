import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Icon from '../components/common/Icon';
import SalesChart from '../components/dashboard/SalesChart';
import LogoLoader from '../components/common/LogoLoader';
import { SaleService } from '../services/saleService';
import { ProductService } from '../services/productService';
import { CustomerService } from '../services/customerService';
import { Sale } from '../types/sale';
import { Product } from '../types/product';
import { Customer } from '../types/customer';
import './Dashboard.css';

interface StatCardProps {
    title: string;
    value: string;
    icon: string;
    change?: string;
    positive?: boolean;
    gradient: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, change, positive, gradient }) => {
    return (
        <div className="stat-card" style={{ background: gradient }}>
            <div className="stat-header">
                <div className="stat-icon-container">
                    <Icon name={icon} size={28} className="stat-icon" />
                </div>
                {change && (
                    <div className="stat-change">
                        <span className={positive ? 'change-positive' : 'change-negative'}>
                            {positive ? '↗' : '↘'} {change}
                        </span>
                    </div>
                )}
            </div>
            <div className="stat-content">
                <h3 className="stat-title">{title}</h3>
                <p className="stat-value">{value}</p>
            </div>
        </div>
    );
};

const Dashboard: React.FC = () => {
    const { currentUser } = useAuth();
    const [loading, setLoading] = useState(true);

    const [sales, setSales] = useState<Sale[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);

    useEffect(() => {
        loadDashboardData();
    }, [currentUser]);

    const loadDashboardData = async () => {
        if (!currentUser?.quincaillerieId) return;
        setLoading(true);
        try {
            // Load everything in parallel
            const [salesData, productsData, customersData] = await Promise.all([
                SaleService.getSalesByQuincaillerie(currentUser.quincaillerieId, 100), // Get last 100 sales
                ProductService.getProductsByQuincaillerie(currentUser.quincaillerieId),
                CustomerService.getCustomersByQuincaillerie(currentUser.quincaillerieId)
            ]);

            setSales(salesData);
            setProducts(productsData);
            setCustomers(customersData);
        } catch (error) {
            console.error("Error loading dashboard:", error);
        } finally {
            setLoading(false);
        }
    };

    // --- CALCULATIONS ---

    const todaySales = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return sales.filter(s => s.createdAt && s.createdAt >= today);
    }, [sales]);

    const totalRevenueToday = useMemo(() => {
        return todaySales.reduce((sum, s) => sum + s.totalAmount, 0);
    }, [todaySales]);

    const totalProducts = products.length;
    const lowStockProducts = products.filter(p => p.stock <= 5);

    // Revenue Month Calculation
    const monthRevenue = useMemo(() => {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        return sales
            .filter(s => s.createdAt && s.createdAt >= startOfMonth)
            .reduce((sum, s) => sum + s.totalAmount, 0);
    }, [sales]);

    // Construct Activities Log
    const activities = useMemo(() => {
        // Mix Sales and Low Stock alerts
        const salesActs = sales.slice(0, 5).map(s => ({
            id: s.id,
            type: 'sale',
            message: `Vente ${s.totalAmount.toLocaleString()} F (${s.items.length} articles)`,
            time: s.createdAt ? new Date(s.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
            icon: 'sales',
            date: s.createdAt // for sorting
        }));

        // Maybe add recent products added? Not tracked yet.
        // Let's us show Alerts as activities
        const alertActs = lowStockProducts.slice(0, 3).map(p => ({
            id: `alert-${p.id}`,
            type: 'alert',
            message: `Stock faible : ${p.name} (${p.stock})`,
            time: 'Maintenant',
            icon: 'warning',
            date: new Date()
        }));

        // Sort by date desc
        return [...salesActs, ...alertActs].sort((a: any, b: any) => b.date - a.date).slice(0, 8);

    }, [sales, lowStockProducts]);


    if (loading) return <LogoLoader fullScreen text="Chargement du tableau de bord..." />;

    return (
        <div className="dashboard">
            {/* Stats Grid */}
            <div className="stats-grid">
                <StatCard
                    title="Ventes du jour"
                    value={`${totalRevenueToday.toLocaleString()} FCFA`}
                    icon="money"
                    change={`${todaySales.length} ventes`}
                    positive={true}
                    gradient="linear-gradient(135deg, rgba(168, 85, 247, 0.2) 0%, rgba(168, 85, 247, 0.05) 100%)"
                />
                <StatCard
                    title="Produits en stock"
                    value={totalProducts.toString()}
                    icon="products"
                    gradient="linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(16, 185, 129, 0.05) 100%)"
                />
                <StatCard
                    title="Alertes stock"
                    value={lowStockProducts.length.toString()}
                    icon="warning"
                    positive={lowStockProducts.length === 0}
                    change={lowStockProducts.length > 0 ? "Attention req." : "Tout va bien"}
                    gradient="linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(245, 158, 11, 0.05) 100%)"
                />
                <StatCard
                    title="Clients"
                    value={customers.length.toString()}
                    icon="customers"
                    change="Total"
                    positive={true}
                    gradient="linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(59, 130, 246, 0.05) 100%)"
                />
            </div>

            {/* Main Content Grid */}
            <div className="dashboard-grid">
                {/* Chart Card */}
                {/* Chart Card */}
                <div className="dashboard-card chart-card">
                    <div className="card-header">
                        <div>
                            <h2 className="card-title">Évolution des ventes</h2>
                            <p className="card-subtitle">7 derniers jours</p>
                        </div>
                        <div className="card-actions">
                            <button className="action-btn active">Semaine</button>
                        </div>
                    </div>
                    <div className="card-body" style={{ minHeight: '250px' }}>
                        <SalesChart sales={sales} period="week" />
                    </div>
                </div>

                {/* Recent Activities */}
                <div className="dashboard-card activity-card">
                    <div className="card-header">
                        <h2 className="card-title">Activités récentes</h2>
                    </div>
                    <div className="card-body">
                        {activities.length === 0 ? (
                            <p style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: '20px' }}>Aucune activité récente</p>
                        ) : (
                            <ul className="activity-list">
                                {activities.map((activity: any) => (
                                    <li key={activity.id} className="activity-item">
                                        <div className="activity-icon" style={{
                                            color: activity.type === 'alert' ? 'var(--danger-color)' : 'var(--success-color)',
                                            background: activity.type === 'alert' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)'
                                        }}>
                                            <Icon name={activity.icon} size={20} />
                                        </div>
                                        <div className="activity-content">
                                            <p className="activity-message">{activity.message}</p>
                                            <p className="activity-time">{activity.time}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>

            {/* Bottom Grid */}
            <div className="bottom-grid">
                {/* Low Stock Alerts */}
                <div className="dashboard-card">
                    <div className="card-header">
                        <h2 className="card-title">⚠️ À réapprovisionner</h2>
                    </div>
                    <div className="card-body">
                        {lowStockProducts.length === 0 ? (
                            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--success-color)' }}>
                                <Icon name="check" size={24} />
                                <p>Tous les stocks sont bons !</p>
                            </div>
                        ) : (
                            <div className="top-products">
                                {lowStockProducts.slice(0, 5).map((p) => (
                                    <div key={p.id} className="product-item">
                                        <div className="product-rank" style={{ background: 'var(--danger-color)' }}>!</div>
                                        <div className="product-info">
                                            <p className="product-name">{p.name}</p>
                                            <p className="product-sales" style={{ color: 'var(--danger-color)' }}>Reste : {p.stock} {p.unit}</p>
                                        </div>
                                        <div className="product-value">{p.price.toLocaleString()} F</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="dashboard-card">
                    <div className="card-header">
                        <h2 className="card-title">Performance Globale</h2>
                    </div>
                    <div className="card-body">
                        <div className="quick-stats">
                            <div className="quick-stat-item">
                                <span className="quick-stat-label">Panier Moyen (Auj.)</span>
                                <span className="quick-stat-value">
                                    {todaySales.length > 0
                                        ? Math.round(totalRevenueToday / todaySales.length).toLocaleString()
                                        : 0} FCFA
                                </span>
                            </div>
                            <div className="quick-stat-item">
                                <span className="quick-stat-label">Meilleure Vente (Auj.)</span>
                                <span className="quick-stat-value">
                                    {todaySales.length > 0
                                        ? Math.max(...todaySales.map(s => s.totalAmount)).toLocaleString()
                                        : 0} FCFA
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
