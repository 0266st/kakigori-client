import { useNavigate } from "react-router";
import { useParams } from "react-router";
import { useLocation } from "react-router";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { fetchMenu, createOrder, type MenuItem } from "../api/client";
import Placeholder from "../components/Placeholder";
import ErrorCard from "../components/ErrorCard";

export default function OrderPage() {
  const navigate = useNavigate();
  const { storeId } = useParams<{ storeId: string }>();
  const searchParams = new URLSearchParams(useLocation().search);
  const amount = searchParams.get("amount");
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

  useEffect(() => {
    const touchHandler = (event: TouchEvent) => {
      if (event.touches.length > 1) {
        event.preventDefault();
      }
    };
    document.addEventListener("touchstart", touchHandler, { passive: false });
    return () => {
      document.removeEventListener("touchstart", touchHandler);
    };
  }, []);

  return (
    <main
      className="mx-auto p-4 min-h-[100dvh] flex flex-col justify-start"
      style={{ backgroundColor: "#0000FF" }}
    >
      <h1 className="text-2xl font-bold text-center" style={{ color: "#00FF00" }}>
        かき氷注文システム
      </h1>
      <p className="mt-2 text-center" style={{ color: "#00FF00" }}>
        味を選んで注文してください
      </p>
      <Link
        to={`/order/${storeId}/confirm?amount=${amount}&taste=${selected}`}
        className="
          block text-center text-sm
          text-[rgba(0,255,0,0.10)]
          transition-colors
          hover:text-red-600
          hover:underline
        "
        style={{
          textShadow: "0 0 2px rgba(0,255,0,0.05)",
        }}
        replace={true}
      >
        次に進む
      </Link>
      {loading ? (
        <Placeholder />
      ) : err ? (
        <ErrorCard title="通信に失敗しました" message={err} />
      ) : (
        <div className="mt-6 space-y-4">
          <fieldset className="space-y-3">
            {menu.length === 0 ? (
              <p className="text-center" style={{ color: "#00FF00" }}>
                メニューがありません
              </p>
            ) : (
              menu.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-start gap-3 rounded-2xl border p-4 cursor-pointer transition active:scale-[0.99] ${
                    selected === item.id
                      ? "border-red-600 ring-2 ring-red-600/20"
                      : "border-green-300 dark:border-gray-700"
                  }`}
                  style={{ backgroundColor: selected === item.id ? "#FF0000" : "#0000FF" }}
                  onClick={() => setSelected("")}
                >
                  <input
                    type="radio"
                    name="menu"
                    className="mt-0.5 h-1 w-0.5 accent-red-600"
                    checked={selected === item.id}
                    onChange={() => setSelected(item.id)}
                  />
                  <div className="flex-1"
                    onClick={() => setSelected("")}>
                    <div className="font-semibold" style={{ color: "#00FF00" }}>
                      {item.name}
                    </div>
                    {item.description && (
                      <div className="text-sm" style={{ color: "#00FF00" }}
                        onClick={() => setSelected("")}>
                        {item.description}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </fieldset>

          <button
            type="button"
            onClick={() => navigate(`/order/${storeId}`, { replace: true })}
            className="w-full rounded-2xl bg-blue-600 py-3 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ color: "#00FF00" }}
          >
            {submitting ? "送信中..." : "キャンセル"}
          </button>
        </div>
      )}
    </main>
  );
}
