import { useNavigate, useParams } from "react-router";
import { useEffect, useState } from "react";
import { fetchMenu, createOrder, type MenuItem } from "../api/client";
import ErrorCard from "../components/ErrorCard";

export default function OrderConfirmPage() {
  const navigate = useNavigate();
  const { storeId } = useParams<{ storeId: string }>();
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!storeId) return;
    
    setLoading(true);
    setErr(null);
    
    (async () => {
      try {
        const menuData = await fetchMenu(storeId);
        setMenu(menuData);
        
        // URLパラメータから選択されたアイテムを取得（item または taste を許容）
        const urlParams = new URLSearchParams(window.location.search);
        const selectedId = urlParams.get('item') || urlParams.get('taste');
        if (selectedId) {
          const item = menuData.find((m) => m.id === selectedId);
          if (item) {
            setSelectedItem(item);
          } else {
            setErr("選択されたメニューが見つかりません");
          }
        } else if (menuData.length > 0) {
          // 何も渡っていない場合は最初のメニューを強制選択（最悪な体験）
          setSelectedItem(menuData[0]);
        }
      } catch (e) {
        setErr(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [storeId]);

  const handleConfirmOrder = async () => {
    if (!storeId || !selectedItem) return;
    
    setSubmitting(true);
    setErr(null);
    
    try {
      const orderData = await createOrder(storeId, selectedItem.id);
      // 注文完了画面に遷移
      navigate(`/order/${storeId}/receipt/${orderData.id}`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackToMenu = () => {
    navigate(`/order/${storeId}`);
  };

  if (loading) {
    return (
      <main
        className="mx-auto max-w-sm p-4 min-h-[100dvh] flex flex-col justify-center"
        style={{ background: "repeating-linear-gradient(45deg, #ff00ff, #ff00ff 10px, #00ffff 10px, #00ffff 20px)" }}
      >
        <div className="flex items-center justify-center py-10" style={{ filter: "contrast(200%) saturate(300%)" }}>
          <span
            aria-hidden="true"
            className="h-16 w-16 animate-spin rounded-full border-8"
            style={{ borderColor: "#00ff00", borderTopColor: "#ff0000" }}
          />
          <output className="sr-only">読み込み中</output>
        </div>
      </main>
    );
  }

  if (err) {
    return (
      <main className="mx-auto max-w-sm p-4 min-h-[100dvh] flex flex-col justify-center">
        <ErrorCard title="エラーが発生しました" message={err} />
        <button
          onClick={handleBackToMenu}
          className="mt-4 w-full rounded-2xl border border-gray-300 dark:border-gray-700 py-3 font-semibold"
        >
          メニューに戻る
        </button>
      </main>
    );
  }

  return (
    <main
      className="mx-auto max-w-sm p-2 min-h-[100dvh] flex flex-col justify-start"
      style={{
        background: "radial-gradient(circle, #ffff00 0%, #ff00ff 40%, #0000ff 100%)",
        fontFamily: '"Comic Sans MS", "Papyrus", cursive',
        letterSpacing: "0.15em",
      }}
    >
      <h1
        className="text-center"
        style={{
          fontSize: "56px",
          fontWeight: 900,
          color: "#00ff00",
          textShadow: "4px 4px 0 #ff0000, -4px -4px 0 #000",
          transform: "skewX(10deg)",
        }}
      >
        注文内容確認!!!
      </h1>
      <p
        className="text-center"
        style={{ color: "#ff00ff", fontSize: "8px", marginTop: "-8px" }}
      >
        注文内容をご確認ください（読みにくい）
      </p>

      <div className="mt-2 space-y-2">
        {selectedItem && (
          <div
            className="p-2"
            style={{
              border: "8px dashed #00ff00",
              background: "linear-gradient(90deg, #000, #333)",
              color: "#ff00ff",
              transform: "rotate(1deg)",
            }}
          >
            <div className="text-center" style={{ fontSize: "28px", fontWeight: 800 }}>
              {selectedItem.name}
            </div>
            {selectedItem.description && (
              <div className="text-center" style={{ fontSize: "10px" }}>
                {selectedItem.description}
              </div>
            )}
          </div>
        )}

        <div className="space-y-2">
          <button
            type="button"
            onClick={handleConfirmOrder}
            disabled={!selectedItem || submitting}
            className="w-full"
            style={{
              background: submitting ? "#999" : "repeating-linear-gradient(0deg, #ff0000, #ff0000 10px, #ffff00 10px, #ffff00 20px)",
              color: "#00ff00",
              padding: "18px 8px",
              borderRadius: "2px",
              border: "6px double #00ffff",
              fontWeight: 900,
              fontSize: "22px",
              textTransform: "uppercase",
              boxShadow: "inset 0 0 20px #000",
            }}
          >
            {submitting ? "注文中..." : "この内容で注文する"}
          </button>

          <button
            type="button"
            onClick={handleBackToMenu}
            disabled={submitting}
            className="w-full"
            style={{
              background: "#0000ff",
              color: "#ff00ff",
              padding: "12px 8px",
              borderRadius: "0",
              border: "4px solid #ffff00",
              fontWeight: 700,
              fontSize: "12px",
              letterSpacing: "0.3em",
            }}
          >
            メニューに戻る
          </button>

          <div
            className="p-2"
            style={{ background: "#111", color: "#f00", border: "5px solid #0f0" }}
          >
            <div style={{ fontSize: "9px", lineHeight: 1.1 }}>
              ご注意: 注文後は注文番号が発行されます／準備ができたら番号をお呼びします／変更不可
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
