document.addEventListener('DOMContentLoaded', function() {
    const allbuttons = document.querySelectorAll('.searchBtn');
    const searchBar = document.querySelector('.searchBar');
    const searchInput = document.getElementById('searchInput');
    const searchClose = document.getElementById('searchClose');

    allbuttons.forEach(function(button) {
        button.addEventListener('click', function() {
            if (searchBar.style.visibility === 'hidden') {
                searchBar.style.visibility = 'visible';
                searchBar.style.transform = 'translateY(0)';
                searchBar.classList.add('open');
                this.setattribute('aria-expanded', 'true');
                searchInput.focus();
            } else {
                searchBar.style.visibility = 'hidden';
                searchBar.style.transform = 'translateY(-100px)';
            }
        });
    });
    
    searchClose.addEventListener('click', function() {
        searchBar.style.visibility = 'hidden';
        searchBar.classList.remove('open');
        searchBar.style.transform = 'translateY(-100px)';
        this.setattribute('aria-expanded', 'false');
    });
});