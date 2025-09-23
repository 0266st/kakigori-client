import Modal from "./Modal";
import React, { useState } from "react";
import { useNavigate } from "react-router";
import { useParams } from "react-router";

export default function OrderStartButton() {
  const [isFirstOpen, setIsFirstOpen] = useState(false);
  const [isSecondOpen, setIsSecondOpen] = useState(false);
  const { storeId } = useParams<{ storeId: string }>();
  const navigate = useNavigate();

  return (
    <>
      <button
        className="container mt-6 rounded-2xl border border-green-300 bg-green-50 p-4 dark:bg-green-900/20 dark:text-green-200 flex justify-center items-center"
        onClick={() => setIsFirstOpen(true)}
      >
        <div className="text-white-800">注文を始める</div>
      </button>
      <Modal open={isFirstOpen} onClose={() => setIsFirstOpen(false)}>
        <div className="p-4 text-red-800">
          <p>注文を開始しませんよね？</p>
          <div className="flex justify-end gap-2 mt-4">
            <button
              className="px-4 py-2 rounded bg-gray-200 text-white"
              onClick={() => {
                setIsFirstOpen(false);
                setIsSecondOpen(true);
              }}
            >
              いいえ
            </button>
            <button
              className="px-4 py-2 rounded bg-green-500 text-white"
              onClick={() => {
                setIsFirstOpen(false);
              }}
            >
              はい
            </button>
          </div>
        </div>
      </Modal>
      <Modal open={isSecondOpen} onClose={() => setIsFirstOpen(false)}>
        <div className="p-4 text-red-800">
          <p>本当に開始するんですね？</p>
          <div className="flex justify-end gap-2 mt-4">
            <button
              className="px-4 py-2 rounded bg-gray-200 text-white"
              onClick={() => navigate("/order/TESTLOCAL/amount")}
            >
              はい
            </button>
            <button
              className="px-4 py-2 rounded bg-green-500 text-white"
              onClick={() => {
                setIsSecondOpen(false);
              }}
            >
              いいえ
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
