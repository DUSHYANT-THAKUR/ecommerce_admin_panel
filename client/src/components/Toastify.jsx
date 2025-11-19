import React from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../css/Toastify.css'; // Make sure this file exists and is imported

export const Toastify = () => {
  return (
    <ToastContainer
      position="bottom-right"
      autoClose={4000}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      toastClassName="custom-toast"
      bodyClassName="custom-toast-body"
      progressClassName="custom-progress-bar"
    />
  );
};

export const showToast = (message, type = 'success') => {
  toast[type](message, {
    icon: type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️',
  });
};
