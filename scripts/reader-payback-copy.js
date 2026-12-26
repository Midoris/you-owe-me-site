/* Page-local presentation of the shared copier's successful result. */
(function(){
  function ready(callback){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",callback,{once:true});else callback();}
  ready(function(){
    var cards=Array.prototype.slice.call(document.querySelectorAll(".template-card[data-template-id]"));
    cards.forEach(function(card){var button=card.querySelector("[data-copy-template]");if(button)button.addEventListener("click",function(){card.classList.remove("is-copy-success");},true);});
    window.addEventListener("youoweme:tool-template-copy",function(event){var detail=event&&event.detail;if(!detail||detail.page!=="blog_how_to_ask_someone_to_pay_you_back_without_being_rude")return;var card=cards.find(function(item){return item.getAttribute("data-template-id")===detail.template_id;});if(card)card.classList.add("is-copy-success");});
  });
})();
