
import React from 'react';
import { WGEARecord, Language } from '../types';
import { translations } from '../translations';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';

interface DashboardViewProps {
  lang: Language;
  records: WGEARecord[];
}

const DashboardView: React.FC<DashboardViewProps> = ({ lang, records }) => {
  const t = translations[lang];

  const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#ef4444'];
  
  // Lean Metrics: Counting projects per department
  const deptDataMap = records.reduce((acc, curr) => {
    acc[curr.department] = (acc[curr.department] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.keys(deptDataMap).map(name => ({
    name,
    count: deptDataMap[name]
  }));

  // Lean Metrics: Counting projects per category
  const categoryDataMap = records.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const pieChartData = Object.keys(categoryDataMap).map(key => ({
    name: key,
    value: categoryDataMap[key]
  }));

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-emerald-900 border-l-4 border-amber-400 pl-3 leading-none flex items-center gap-2">
            Audit Workflow Overview
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1 pl-4">Lean monitoring of auditing activities</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="bg-white p-6 rounded-[2rem] border border-emerald-100 shadow-xl relative overflow-hidden group hover:shadow-2xl transition-shadow">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-amber-400 to-emerald-500"></div>
          <h3 className="text-xs font-black text-emerald-900 mb-6 uppercase tracking-[0.2em] flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-emerald-200"></span>
            {lang === 'TH' ? 'จำนวนโครงการแบ่งตามหน่วยงาน' : 'Projects by Department'}
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={10} stroke="#64748b" tickMargin={10} />
                <YAxis fontSize={10} stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ 
                    fontSize: '10px', 
                    borderRadius: '12px', 
                    border: '1px solid #fbbf24', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' 
                  }} 
                  cursor={{fill: '#ecfdf5'}}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={32}>
                   {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-emerald-100 shadow-xl relative overflow-hidden group hover:shadow-2xl transition-shadow">
           <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-amber-400 to-blue-500"></div>
           <h3 className="text-xs font-black text-emerald-900 mb-6 uppercase tracking-[0.2em] flex items-center gap-2">
             <span className="w-2 h-2 bg-blue-500 rounded-full ring-2 ring-blue-200"></span>
             {lang === 'TH' ? 'สัดส่วนประเภทโครงการ' : 'Project Distribution by Category'}
           </h3>
           <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                      formatter={(value: number) => `${value} Projects`}
                      contentStyle={{ 
                        fontSize: '10px', 
                        borderRadius: '12px', 
                        border: '1px solid #fbbf24', 
                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' 
                      }} 
                  />
                  <Legend 
                    layout="vertical" 
                    verticalAlign="middle" 
                    align="right"
                    iconType="circle"
                    wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }}
                  />
                </PieChart>
              </ResponsiveContainer>
           </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
