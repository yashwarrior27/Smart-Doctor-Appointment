import { toast } from "react-toastify";

export const loadStylesheet = (href) => {
    return new Promise((resolve, reject) => {
     
      if (document.querySelector(`link[href="${href}"]`)) {
        return resolve();  
      }
  
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.onload = () => resolve();
      link.onerror = (error) => reject(new Error(`Stylesheet load error: ${href} - ${error.message}`));
      
      document.head.appendChild(link);  
    });
  };
  
  
  export const loadScript = (src, type = 'text/javascript') => {
    return new Promise((resolve, reject) => {
     
      if (document.querySelector(`script[src="${src}"]`)) {
        return resolve();  
      }
  
      const script = document.createElement('script');
      script.src = src;
      script.type = type;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = (error) => reject(new Error(`Script load error: ${src} - ${error.message}`));
  
      document.body.appendChild(script);
    });
  };
  
  
  export const removeStylesheet = (href) => {
    const linkTags = document.querySelectorAll(`link[href='${href}']`);
    if (linkTags.length > 0) {
      linkTags.forEach(link => link.remove());
    }
  };
  
  export const removeScript = (src) => {
    const scriptTags = document.querySelectorAll(`script[src='${src}']`);
    if (scriptTags.length > 0) {
      scriptTags.forEach(script => script.remove());
    }
  };

  export  const handleCopy = (text) => {
  
   if (navigator.clipboard && navigator.clipboard.writeText) {
   
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success("Text copied to clipboard!"))
      .catch(() => toast.error("Failed to copy text."));
  } else {
   
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand("copy");
      toast.success("Text copied to clipboard!");
    } catch (err) {
      toast.error("Failed to copy text.");
    }
    document.body.removeChild(textArea);
  }
  };

  export function reloadprevent(event){event.returnValue = "Please don't reload otherwise your transaction will be lost."; }

  export function Substr(str,concat,length)
 {
    return  str.substring(0, length)+concat+str.substr(-length);
 } 