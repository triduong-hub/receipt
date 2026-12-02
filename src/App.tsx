import { useState } from 'react';
import {
  Zap,
  Droplets,
  Receipt,
  Printer,
  RotateCcw,
  Calculator,
  Users,
  User,
  PlusCircle,
  Trash2,
} from 'lucide-react';
import {
  calculateElectricBill,
  calculateWaterBill,
  formatVnd,
  formatNumber,
  ELECTRIC_TIERS_BASE,
  WATER_TIERS,
  ELECTRIC_VAT_RATE,
  WATER_VAT_RATE,
  ENV_FEE_RATE,
  SERVICE_FEE_RATE,
  type SingleBill,
} from '@/lib/pricing';

type BillType = 'electricMain' | 'electricSub' | 'water';

export default function App() {
  // Công tơ 1 (Chính)
  const [nameElectric1, setNameElectric1] = useState<string>('Khách hàng 1');
  const [prevElectric, setPrevElectric] = useState<string>('');
  const [currentElectric, setCurrentElectric] = useState<string>('');

  // Công tơ 2 (Chia đôi)
  const [hasSubElectric, setHasSubElectric] = useState<boolean>(false);
  const [nameElectric2, setNameElectric2] = useState<string>('Khách hàng 2');
  const [prevElectricSub, setPrevElectricSub] = useState<string>('');
  const [currentElectricSub, setCurrentElectricSub] = useState<string>('');

  // Nước
  const [nameWater, setNameWater] = useState<string>('Khách hàng sử dụng nước');
  const [prevWater, setPrevWater] = useState<string>('');
  const [currentWater, setCurrentWater] = useState<string>('');

  // Bills kết quả
  const [electricMainBill, setElectricMainBill] = useState<SingleBill | null>(null);
  const [electricSubBill, setElectricSubBill] = useState<SingleBill | null>(null);
  const [waterBill, setWaterBill] = useState<SingleBill | null>(null);
  const [showBill, setShowBill] = useState(false);
  const [printTarget, setPrintTarget] = useState<BillType | 'all'>('all');

  const electricConsumption = Number(currentElectric) - Number(prevElectric);
  const electricSubConsumption = Number(currentElectricSub) - Number(prevElectricSub);
  const waterConsumption = Number(currentWater) - Number(prevWater);

  const electricValid =
    prevElectric !== '' &&
    currentElectric !== '' &&
    Number(prevElectric) >= 0 &&
    Number(currentElectric) >= 0 &&
    electricConsumption >= 0;

  const electricSubValid =
    hasSubElectric &&
    prevElectricSub !== '' &&
    currentElectricSub !== '' &&
    Number(prevElectricSub) >= 0 &&
    Number(currentElectricSub) >= 0 &&
    electricSubConsumption >= 0;

  const waterValid =
    prevWater !== '' &&
    currentWater !== '' &&
    Number(prevWater) >= 0 &&
    Number(currentWater) >= 0 &&
    waterConsumption >= 0;

  const canCalculate = electricValid || waterValid;

  function handleCalculate() {
    if (!canCalculate) return;

    if (electricValid) {
      if (hasSubElectric && electricSubValid) {
        setElectricMainBill(calculateElectricBill(Math.max(0, electricConsumption), 0.5, nameElectric1 || 'Khách hàng 1'));
        setElectricSubBill(calculateElectricBill(Math.max(0, electricSubConsumption), 0.5, nameElectric2 || 'Khách hàng 2'));
      } else {
        setElectricMainBill(calculateElectricBill(Math.max(0, electricConsumption), 1, nameElectric1 || 'Khách hàng 1'));
        setElectricSubBill(null);
      }
    } else {
      setElectricMainBill(null);
      setElectricSubBill(null);
    }

    if (waterValid) {
      setWaterBill(calculateWaterBill(Math.max(0, waterConsumption), nameWater || 'Khách hàng'));
    } else {
      setWaterBill(null);
    }

    setShowBill(true);
  }

  function handleReset() {
    setNameElectric1('Khách hàng 1');
    setPrevElectric('');
    setCurrentElectric('');
    setHasSubElectric(false);
    setNameElectric2('Khách hàng 2');
    setPrevElectricSub('');
    setCurrentElectricSub('');
    setNameWater('Khách hàng sử dụng nước');
    setPrevWater('');
    setCurrentWater('');
    setElectricMainBill(null);
    setElectricSubBill(null);
    setWaterBill(null);
    setShowBill(false);
  }

  function handlePrint(type: BillType) {
    setPrintTarget(type);
    setTimeout(() => {
      window.print();
    }, 50);
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm no-print">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-md">
            <Receipt className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">
              Hóa Đơn Tiền Điện & Nước
            </h1>
            <p className="text-sm text-slate-500">
              Tính tiền điện nước lũy tiến · Xuất bill có thông tin tên hộ
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 no-print">
          
          {/* CỘT TIỀN ĐIỆN */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col justify-between">
            <div>
              <div className="bg-amber-500 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-lg font-bold text-white">Tiền Điện</h2>
                </div>

                <button
                  type="button"
                  onClick={() => setHasSubElectric(!hasSubElectric)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    hasSubElectric
                      ? 'bg-amber-800 text-white shadow-inner'
                      : 'bg-white/20 text-white hover:bg-white/30'
                  }`}
                >
                  {hasSubElectric ? <Trash2 className="w-3.5 h-3.5" /> : <PlusCircle className="w-3.5 h-3.5" />}
                  {hasSubElectric ? 'Tắt chia Bill 2' : 'Chia 2 Bill (25-25-50...)'}
                </button>
              </div>

              <div className="p-6 space-y-5">
                {/* Công tơ 1 */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">
                      {hasSubElectric ? 'Công tơ 1 (Hạn mức 50%)' : 'Công tơ Điện Chính'}
                    </span>
                    {electricValid && (
                      <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                        {formatNumber(electricConsumption)} kWh
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        value={nameElectric1}
                        onChange={(e) => setNameElectric1(e.target.value)}
                        placeholder="Tên hộ / Tên người dùng 1"
                        className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Kỳ trước (kWh)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={prevElectric}
                        onChange={(e) => setPrevElectric(e.target.value)}
                        placeholder="1500"
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-amber-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Kỳ này (kWh)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={currentElectric}
                        onChange={(e) => setCurrentElectric(e.target.value)}
                        placeholder="1680"
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-amber-500 outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Công tơ 2 */}
                {hasSubElectric && (
                  <div className="pt-4 border-t border-dashed border-amber-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-orange-600 uppercase tracking-wider">
                        Công tơ 2 (Hạn mức 50%)
                      </span>
                      {electricSubValid && (
                        <span className="text-xs font-bold text-orange-700 bg-orange-50 px-2.5 py-1 rounded-md border border-orange-200">
                          {formatNumber(electricSubConsumption)} kWh
                        </span>
                      )}
                    </div>

                    <div>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="text"
                          value={nameElectric2}
                          onChange={(e) => setNameElectric2(e.target.value)}
                          placeholder="Tên hộ / Tên người dùng 2"
                          className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Kỳ trước (kWh)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={prevElectricSub}
                          onChange={(e) => setPrevElectricSub(e.target.value)}
                          placeholder="800"
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-orange-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Kỳ này (kWh)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={currentElectricSub}
                          onChange={(e) => setCurrentElectricSub(e.target.value)}
                          placeholder="950"
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-orange-500 outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bảng giá điện tham khảo */}
            <div className="p-6 bg-slate-50 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                Bậc giá điện ({hasSubElectric ? 'Hạn mức chia 25-25-50...' : 'Định mức chuẩn'})
              </p>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                {ELECTRIC_TIERS_BASE.map((t) => {
                  const q = hasSubElectric ? 0.5 : 1;
                  const startVal = Math.round((t.from - 1) * q) + 1;
                  const endVal = t.to === Infinity ? Infinity : Math.round(t.to * q);
                  return (
                    <div
                      key={t.label}
                      className="bg-white rounded px-2 py-1 text-center border border-slate-200 shadow-2xs"
                    >
                      <div className="font-semibold text-slate-600">{t.label}</div>
                      <div className="text-[10px] text-slate-400">
                        {t.to === Infinity ? `>${startVal - 1}` : `${startVal}-${endVal}`}
                      </div>
                      <div className="font-bold text-amber-600">
                        {formatNumber(t.price)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* CỘT TIỀN NƯỚC */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col justify-between">
            <div>
              <div className="bg-cyan-600 px-6 py-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center">
                  <Droplets className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-lg font-bold text-white">Tiền Nước</h2>
              </div>

              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-600 uppercase tracking-wider">
                    Đồng hồ nước
                  </span>
                  {waterValid && (
                    <span className="text-xs font-bold text-cyan-700 bg-cyan-50 px-2.5 py-1 rounded-md border border-cyan-200">
                      {formatNumber(waterConsumption)} m³
                    </span>
                  )}
                </div>

                <div>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      value={nameWater}
                      onChange={(e) => setNameWater(e.target.value)}
                      placeholder="Tên hộ / Khách hàng sử dụng nước"
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Kỳ trước (m³)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={prevWater}
                      onChange={(e) => setPrevWater(e.target.value)}
                      placeholder="200"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-cyan-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Kỳ này (m³)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={currentWater}
                      onChange={(e) => setCurrentWater(e.target.value)}
                      placeholder="225"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-cyan-500 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Bảng giá nước tham khảo */}
            <div className="p-6 bg-slate-50 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                Bậc giá nước (đ/m³)
              </p>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {WATER_TIERS.map((t) => (
                  <div
                    key={t.label}
                    className="bg-white rounded px-2 py-1 text-center border border-slate-200 shadow-2xs"
                  >
                    <div className="font-semibold text-slate-600">{t.label}</div>
                    <div className="text-[10px] text-slate-400">
                      {t.to === Infinity ? `>${t.from - 1}` : `${t.from}-${t.to}`}
                    </div>
                    <div className="font-bold text-cyan-600">
                      {formatNumber(t.price)}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-slate-400 mt-2">
                + Thuế GTGT 5% + Phí MT 30% + Phí DV 8% phí môi trường
              </p>
            </div>
          </div>
        </div>

        {/* Nút Tính Hóa Đơn */}
        <div className="flex flex-col sm:flex-row gap-3 mt-6 no-print">
          <button
            onClick={handleCalculate}
            disabled={!canCalculate}
            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold py-3 px-6 rounded-xl shadow hover:shadow-md transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Calculator className="w-5 h-5" />
            Tính Hóa Đơn
          </button>
          {showBill && (
            <button
              onClick={handleReset}
              className="flex items-center justify-center gap-2 bg-white text-slate-600 font-semibold py-3 px-6 rounded-xl border border-slate-300 hover:bg-slate-50 transition"
            >
              <RotateCcw className="w-5 h-5" />
              Nhập lại
            </button>
          )}
        </div>

        {/* Hiển thị danh sách Bill xuất ra */}
        {showBill && (
          <div className="mt-8 space-y-8">
            {electricMainBill && electricMainBill.consumption >= 0 && (
              <SingleBillCard
                type="electricMain"
                bill={electricMainBill}
                title={hasSubElectric ? 'HÓA ĐƠN TIỀN ĐIỆN (CÔNG TƠ 1)' : 'HÓA ĐƠN TIỀN ĐIỆN'}
                vatRate={ELECTRIC_VAT_RATE}
                onPrint={() => handlePrint('electricMain')}
                isPrintTarget={printTarget === 'electricMain'}
              />
            )}

            {electricSubBill && electricSubBill.consumption >= 0 && (
              <SingleBillCard
                type="electricSub"
                bill={electricSubBill}
                title="HÓA ĐƠN TIỀN ĐIỆN (CÔNG TƠ 2)"
                vatRate={ELECTRIC_VAT_RATE}
                onPrint={() => handlePrint('electricSub')}
                isPrintTarget={printTarget === 'electricSub'}
              />
            )}

            {waterBill && waterBill.consumption >= 0 && (
              <SingleBillCard
                type="water"
                bill={waterBill}
                title="HÓA ĐƠN TIỀN NƯỚC"
                vatRate={WATER_VAT_RATE}
                onPrint={() => handlePrint('water')}
                isPrintTarget={printTarget === 'water'}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}

interface SingleBillCardProps {
  type: BillType;
  bill: SingleBill;
  title: string;
  vatRate: number;
  onPrint: () => void;
  isPrintTarget: boolean;
}

function SingleBillCard({ type, bill, title, vatRate, onPrint, isPrintTarget }: SingleBillCardProps) {
  const today = new Date().toLocaleDateString('vi-VN');
  const isElectric = type === 'electricMain' || type === 'electricSub';
  const unit = isElectric ? 'kWh' : 'm³';

  const headerGradient = isElectric
    ? type === 'electricSub'
      ? 'from-orange-600 to-amber-500'
      : 'from-amber-600 to-orange-500'
    : 'from-cyan-600 to-blue-500';

  const icon = isElectric ? <Zap className="w-6 h-6 text-white" /> : <Droplets className="w-6 h-6 text-white" />;
  const accentBg = isElectric ? 'bg-amber-50' : 'bg-cyan-50';
  const accentText = isElectric ? 'text-amber-700' : 'text-cyan-700';
  const accentBorder = isElectric ? 'border-amber-200' : 'border-cyan-200';

  const rows: { label: string; value: number }[] = [
    { label: `Tiền ${isElectric ? 'điện' : 'nước'} (chưa thuế)`, value: bill.subtotal },
  ];

  if (!isElectric && bill.envFee > 0) {
    rows.push({
      label: `Phí môi trường (${Math.round(ENV_FEE_RATE * 100)}% tiền nước)`,
      value: bill.envFee,
    });
    rows.push({
      label: `Phí dịch vụ (${Math.round(SERVICE_FEE_RATE * 100)}% phí môi trường)`,
      value: bill.serviceFee,
    });
  }

  rows.push({
    label: `Thuế GTGT (${Math.round(vatRate * 100)}%)`,
    value: bill.vat,
  });

  return (
    <div
      className={`bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden print:shadow-none print:border-0 print:rounded-none ${
        isPrintTarget ? '' : 'print:hidden'
      }`}
    >
      {/* Bill Header */}
      <div className={`bg-gradient-to-r ${headerGradient} px-6 sm:px-8 py-6 text-white`}>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              {icon}
            </div>
            <div>
              <h2 className="text-xl font-bold">{title}</h2>
              <p className="text-sm opacity-90">Khách hàng: <span className="font-semibold underline decoration-dotted">{bill.customerName || 'Chưa điền tên'}</span></p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs opacity-80">Tổng thanh toán</p>
            <p className="text-2xl font-bold">{formatVnd(bill.total)}</p>
            <p className="text-[11px] opacity-75">Ngày xuất: {today}</p>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-6">
        {/* Lượng tiêu thụ */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 flex-wrap gap-2">
          <div className={`flex items-center gap-2 ${accentText}`}>
            <span className="text-sm font-semibold text-slate-600">Mức tiêu thụ:</span>
            <span className={`text-base font-bold px-3 py-1 rounded-full ${accentBg} border ${accentBorder}`}>
              {formatNumber(bill.consumption)} {unit}
            </span>
          </div>

          {isElectric && bill.quota === 0.5 && (
            <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
              Hạn mức chia 50% (25-25-50-50-50...)
            </span>
          )}
        </div>

        {/* Bảng bậc thang */}
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="text-left px-4 py-2.5 font-semibold">Bậc</th>
                <th className="text-left px-4 py-2.5 font-semibold">Phạm vi ({unit})</th>
                <th className="text-right px-4 py-2.5 font-semibold">Số lượng</th>
                <th className="text-right px-4 py-2.5 font-semibold">Đơn giá</th>
                <th className="text-right px-4 py-2.5 font-semibold">Thành tiền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bill.tiers.map((t, i) => (
                <tr key={i}>
                  <td className="px-4 py-2 font-medium text-slate-700">{t.label}</td>
                  <td className="px-4 py-2 text-slate-500">{t.range}</td>
                  <td className="px-4 py-2 text-right text-slate-700">{formatNumber(t.quantity)}</td>
                  <td className="px-4 py-2 text-right text-slate-700">{formatVnd(t.price)}</td>
                  <td className="px-4 py-2 text-right font-semibold text-slate-800">{formatVnd(t.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Tổng kết tiền */}
        <div className="space-y-1.5 pt-2">
          {rows.map((row, i) => (
            <div key={i} className="flex justify-between px-3 py-1.5 bg-slate-50 rounded text-sm">
              <span className="text-slate-600">{row.label}</span>
              <span className="font-semibold text-slate-800">{formatVnd(row.value)}</span>
            </div>
          ))}
          <div className={`flex justify-between px-4 py-3 ${accentBg} rounded-lg border ${accentBorder} mt-3`}>
            <span className="font-bold text-slate-800">Tổng tiền thanh toán</span>
            <span className={`text-lg font-bold ${accentText}`}>{formatVnd(bill.total)}</span>
          </div>
        </div>

        {/* Nút in */}
        <div className="no-print pt-2">
          <button
            onClick={onPrint}
            className="flex items-center justify-center gap-2 bg-slate-800 text-white text-xs font-semibold py-2.5 px-4 rounded-lg hover:bg-slate-900 transition"
          >
            <Printer className="w-4 h-4" />
            In hóa đơn này
          </button>
        </div>

        {/* Chữ ký khi in */}
        <div className="hidden print:flex justify-between mt-12 text-xs text-slate-600 pt-6 border-t border-slate-200">
          <div className="text-center">
            <p className="font-semibold">Khách hàng</p>
            <p className="mt-12">___________________</p>
            <p className="mt-1 text-[10px] text-slate-400">({bill.customerName})</p>
          </div>
          <div className="text-center">
            <p className="font-semibold">Người lập hóa đơn</p>
            <p className="mt-12">___________________</p>
          </div>
        </div>
      </div>
    </div>
  );
}