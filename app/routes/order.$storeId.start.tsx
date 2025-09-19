import { useNavigate } from "react-router";
import { useParams } from "react-router";
import { useEffect, useState } from "react";
import { fetchMenu, createOrder, type MenuItem } from "../api/client";
import Placeholder from "../components/Placeholder";
import ErrorCard from "../components/ErrorCard";

export default function OrderPage() {
  const navigate = useNavigate();
  const { storeId } = useParams<{ storeId: string }>();
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [selected, setSelected] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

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
    if (!storeId || !selected) return;
    setSubmitting(true);
    setErr(null);
    try {
      const data = await createOrder(storeId, selected);
      // 注文IDを受け取ったら完了画面に遷移
      navigate(`/order/${storeId}/receipt/${data.id}`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-sm p-4 min-h-[100dvh] flex flex-col justify-start">
      <h1 className="text-2xl font-bold text-center">かき氷注文システム</h1>
      <p className="mt-2 text-center text-gray-600 dark:text-gray-300">
        まず個数を入力してください。
      </p>

      {loading ? (
        <Placeholder />
      ) : err ? (
        <ErrorCard title="通信に失敗しました" message={err} />
      ) : (
        <div className="mt-6 space-y-4">
          <div className="flex flex-col items-center space-y-4">
            <div className="text-xl font-semibold">
              {selected || 0}個
            </div>
            <div className="flex items-center space-x-6">
              <button
                type="button"
                aria-label="マイナス"
                className="w-10 h-10 rounded-full bg-gray-200 text-2xl flex items-center justify-center"
                onClick={() => setSelected((prev) => {
                  const num = Number(prev) || 0;
                  return num > 0 ? String(num - 1) : "0";
                })}
                disabled={submitting}
              >
                －
              </button>
              <button
                type="button"
                aria-label="プラス"
                className="w-10 h-10 rounded-full bg-gray-200 text-2xl flex items-center justify-center"
                onClick={() => setSelected((prev) => {
                  const num = Number(prev) || 0;
                  return String(num + 1);
                })}
                disabled={submitting}
              >
                ＋
              </button>
            </div>
            <button
              type="button"
              className="mt-2 px-6 py-2 rounded-xl bg-blue-500 text-white font-bold"
              onClick={() => setSelected(selected)}
              disabled={submitting}
            >
              反映
            </button>
          </div>
          <button
            type="button"
            onClick={handleOrder}
            disabled={!selected || submitting}
            className="w-full rounded-2xl bg-blue-600 text-white py-3 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? "送信中..." : "次へ"}
          </button>
        </div>
      )}
    </main>
  );
}
