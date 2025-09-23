import { useNavigate } from "react-router";
import { useParams } from "react-router";
import { useEffect, useState } from "react";
import { fetchMenu, createOrder, type MenuItem } from "../api/client";
import Placeholder from "../components/Placeholder";
import ErrorCard from "../components/ErrorCard";
import { Link } from "react-router";

const isValidAmount = (amount: number) => amount >= 1 && amount < 20 && Number.isInteger(amount);



export default function OrderPage() {
  const navigate = useNavigate();
  const { storeId } = useParams<{ storeId: string }>();
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [amount, setAmount] = useState<number>(20);
  const [submitting, setSubmitting] = useState(false);

  const increaseAmount = () => {
    if (isValidAmount(amount + 1)) setAmount(amount + 1);
    else if (amount == 19) setAmount(1);
  }
  const decreaseAmount = () => {
    if (isValidAmount(amount - 1)) setAmount(amount - 1);
  }

  useEffect(() => {
    if (!storeId) return;
    setLoading(true);
    setErr(null);
    (async () => {
      try {
        const items = await fetchMenu(storeId);
        setMenu(items);
      } catch (e) {
        setErr(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [storeId]);

  // 送信ボタンクリックで注文の送信
  const handleOrder = async () => {
    if (!storeId || !amount) return;
    setSubmitting(true);
    setErr(null);
    try {
      const data = await createOrder(storeId, amount.toString());
      // 注文IDを受け取ったら完了画面に遷移
      navigate(`/order/${storeId}/receipt/${data.id}`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="w-full p-4 min-h-[100dvh] flex flex-col justify-start"
      style={{ backgroundColor: "#FF0000" }}
    >
      <h1 className="text-2xl font-bold text-center" style={{ color: "#0000FF" }}>
        かき氷注文システム
      </h1>
      <p
        className="mt-2 text-center"
        style={{ color: "#0000FF" }}
      >
        まず個数を選んでくだ<br />さい。
      </p>

      {loading ? (
        <Placeholder />
      ) : err ? (
        <ErrorCard title="通信に失敗しました" message={err} />
      ) : (
        <div className="mt-6 space-y-4">
          <div className="flex flex-row items-center justify-center space-x-4">
            <button
              type="button"
              onClick={increaseAmount}
              disabled={!amount || submitting}
              className="w-12 aspect-square flex items-center justify-center rounded-2xl bg-blue-600"
              style={{ color: "#0000FF" }}
            >
              +
            </button>
            <div
              className="text-xl font-semibold min-w-[48px] text-center"
              style={{ color: "#0000FF" }}
            >
              {amount.toString() || 0}個
            </div>
            <button
              type="button"
              onClick={decreaseAmount}
              disabled={!amount || submitting}
              className="w-12 aspect-square flex items-center justify-center rounded-2xl bg-blue-600"
              style={{ color: "#0000FF" }}
            >
              -
            </button>
          </div>

          <button
            type="button"
            onClick={() => navigate("/")}
            disabled={!amount || submitting}
            className="w-full rounded-2xl bg-blue-600 py-3 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ color: "#00FF00" }}
          >
            キャンセ<br/>ル
          </button>
          <Link
            to={`/order/${storeId}/taste?amount=${amount}`}
            className="
              block text-center text-sm
              text-[rgba(0,0,255,0.08)]
              transition-colors
              hover:text-blue-600 
              hover:underline
            "
            style={{
              textShadow: "0 0 2px rgba(0,0,255,0.03)",
            }}
          >
            次に進む
          </Link>
        </div>
      )}
    </main>
  );
}
