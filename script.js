// Task Dashboard 
$(function () {
  let tasks = [
    { id: 1, text: 'Review project proposal', done: false },
    { id: 2, text: 'Send weekly report', done: true },
    { id: 3, text: 'Update documentation', done: false }
  ];
  let nextId = 4, filter = 'all', search = '';

  function render() {
    const visible = tasks.filter(t =>
      (filter === 'all' || (filter === 'done') === t.done) &&
      (!search || t.text.toLowerCase().includes(search))
    );
    $('#task-list').empty();
    visible.length ? $('#empty').hide() : $('#empty').show();
    visible.forEach(t => $(`
      <li class="task-item ${t.done ? 'done' : ''}" data-id="${t.id}">
        <span class="drag-handle">&#x2630;</span>
        <button class="check-btn ${t.done ? 'checked' : ''}">
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path d="M1.5 5l2.5 2.5 4.5-5" stroke="#4caf50" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <span class="task-text">${$('<div>').text(t.text).html()}</span>
        <button class="del-btn">&#x2715;</button>
      </li>`).hide().appendTo('#task-list').fadeIn(150));
    const done = tasks.filter(t => t.done).length;
    $('#s-total').text(tasks.length);
    $('#s-done').text(done);
    $('#s-left').text(tasks.length - done);
  }

  $('#add-btn').on('click', function () {
    const val = $('#new-task').val().trim();
    if (!val) return;
    tasks.push({ id: nextId++, text: val, done: false });
    $('#new-task').val('').focus();
    render();
  });

  $('#new-task').on('keydown', e => e.key === 'Enter' && $('#add-btn').click());

  $('#task-list').on('click', '.check-btn', function () {
    tasks.find(x => x.id === +$(this).closest('.task-item').data('id')).done ^= true;
    render();
  });

  $('#task-list').on('click', '.del-btn', function () {
    tasks = tasks.filter(x => x.id !== +$(this).closest('.task-item').data('id'));
    $(this).closest('.task-item').fadeOut(150, render);
  });

  $('#task-list').on('dblclick', '.task-text', function () {
    const t = tasks.find(x => x.id === +$(this).closest('.task-item').data('id'));
    const $inp = $('<input class="edit-input">').val(t.text);
    $(this).replaceWith($inp);
    $inp.focus().select();
    const save = () => { t.text = $inp.val().trim() || t.text; render(); };
    $inp.on('blur', save).on('keydown', e => e.key === 'Enter' ? save() : e.key === 'Escape' && render());
  });

  $('.filter-btn').on('click', function () {
    filter = $(this).data('f');
    $('.filter-btn').removeClass('active').filter(this).addClass('active');
    render();
  });

  $('#search').on('input', function () { search = $(this).val().toLowerCase().trim(); render(); });

  $('#task-list').sortable({
    handle: '.drag-handle',
    placeholder: 'task-item ui-sortable-placeholder',
    axis: 'y',
    update() {
      const order = $('#task-list .task-item').map((_, el) => +$(el).data('id')).get();
      tasks = order.map(id => tasks.find(t => t.id === id));
    }
  });

  render();
});


// Appointment Booking 
$(function () {
  let slots = ['9:00 AM','9:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM',
               '12:00 PM','12:30 PM','1:00 PM','1:30 PM','2:00 PM','2:30 PM',
               '3:00 PM','3:30 PM','4:00 PM','4:30 PM'].map(t => ({ time: t, booked: false }));
  let selected = null, filter = 'all';

  function render() {
    const booked = slots.filter(s => s.booked).length;
    $('#s-total').text(slots.length); $('#s-booked').text(booked); $('#s-avail').text(slots.length - booked);

    const visible = filter === 'available' ? slots.filter(s => !s.booked)
                  : filter === 'booked'    ? slots.filter(s => s.booked) : slots;
    $('#slots').empty();
    visible.forEach(s => $(`
      <div class="slot ${s.booked ? 'booked' : s.time === selected ? 'selected' : 'available'}" data-time="${s.time}">
        <div class="time">${s.time}</div><div class="dot"></div>
      </div>`).hide().appendTo('#slots').fadeIn(140));

    const sel = slots.find(s => s.time === selected);
    $('#book-btn').prop('disabled', !sel || sel.booked);
    $('#cancel-btn').prop('disabled', !sel || !sel.booked);
    $('#msg').text(!sel ? 'Select a slot' : sel.time + (sel.booked ? ' — booked' : ' — available'));

    const bookedList = slots.filter(s => s.booked);
    $('#booking-list').empty();
    bookedList.length ? $('#no-bookings').hide() : $('#no-bookings').show();
    bookedList.forEach(s => $(`
      <li><span>${s.time}</span><button class="cancel-x" data-time="${s.time}">&#x2715;</button></li>`)
      .hide().appendTo('#booking-list').fadeIn(140));
  }

  $('#slots').on('click', '.slot', function () {
    selected = $(this).data('time') === selected ? null : $(this).data('time');
    render();
  });

  $('#book-btn').on('click', function () {
    slots.find(x => x.time === selected).booked = true; render();
  });

  $('#cancel-btn').on('click', function () {
    slots.find(x => x.time === selected).booked = false; render();
  });

  $('#booking-list').on('click', '.cancel-x', function () {
    const time = $(this).data('time');
    slots.find(x => x.time === time).booked = false;
    if (selected === time) selected = null;
    $(this).closest('li').fadeOut(140, render);
  });

  $('#toolbar').on('click', '.f-btn', function () {
    filter = $(this).data('f'); selected = null;
    $('.f-btn').removeClass('active').filter(this).addClass('active');
    render();
  });

  render();
});