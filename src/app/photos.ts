// Openly licensed photos from Wikimedia Commons, credited in CREDITS.md and on the #credits page.
import p_arepa from './photos/arepa.webp'
import p_arepa2 from './photos/arepa2.webp'
import p_bandeja from './photos/bandeja.webp'
import p_cafe from './photos/cafe.webp'
import p_cake from './photos/cake.webp'
import p_ceviche from './photos/ceviche.webp'
import p_ceviche2 from './photos/ceviche2.webp'
import p_cocktail from './photos/cocktail.webp'
import p_croissant from './photos/croissant.webp'
import p_grill from './photos/grill.webp'
import p_hero from './photos/hero.webp'
import p_hotel from './photos/hotel.webp'
import p_kitchen from './photos/kitchen.webp'
import p_latte from './photos/latte.webp'
import p_plating from './photos/plating.webp'
import p_prep from './photos/prep.webp'
import p_ramen from './photos/ramen.webp'
import p_sancocho from './photos/sancocho.webp'
import p_steak from './photos/steak.webp'
import p_team from './photos/team.webp'

export const PHOTOS: Record<string, string> = {
  'arepa': p_arepa,
  'arepa2': p_arepa2,
  'bandeja': p_bandeja,
  'cafe': p_cafe,
  'cake': p_cake,
  'ceviche': p_ceviche,
  'ceviche2': p_ceviche2,
  'cocktail': p_cocktail,
  'croissant': p_croissant,
  'grill': p_grill,
  'hero': p_hero,
  'hotel': p_hotel,
  'kitchen': p_kitchen,
  'latte': p_latte,
  'plating': p_plating,
  'prep': p_prep,
  'ramen': p_ramen,
  'sancocho': p_sancocho,
  'steak': p_steak,
  'team': p_team,
  's-p1': p_ceviche,
  's-p2': p_steak,
  's-p3': p_croissant,
  's-p4': p_cocktail,
  's-p5': p_sancocho,
  's-p7': p_ramen,
  's-p8': p_plating,
  's-p9': p_arepa,
  's-p10': p_latte,
  's-fogon': p_bandeja,
  's-dulce': p_cake,
  's-brasa': p_grill,
  's-tinto': p_cafe,
  's-mar': p_ceviche2,
  's-arepa': p_arepa2,
  's-caoba': p_hotel,
  's-nube': p_ramen,
}

export const CREDITS: { file: string; title: string; author: string; license: string; page: string }[] = [
  {"file": "arepa", "title": "Arepas 3.jpg", "author": "Fora do Eixo", "license": "CC BY-SA 2.0", "page": "https://commons.wikimedia.org/wiki/File:Arepas_3.jpg"},
  {"file": "arepa2", "title": "Arepa de trigo.JPG", "author": "Pintoandres90", "license": "CC BY-SA 3.0", "page": "https://commons.wikimedia.org/wiki/File:Arepa_de_trigo.JPG"},
  {"file": "bandeja", "title": "Bandeja Paisa (Bogotá).jpg", "author": "Edgar Zuniga Jr.", "license": "CC BY 2.0", "page": "https://commons.wikimedia.org/wiki/File:Bandeja_Paisa_(Bogot%C3%A1).jpg"},
  {"file": "cafe", "title": "Newark-on-Trent, Interior of 'Cherizena Coffee Shop', 23-24 Stodman Street - geograph.org.uk - 7846323.jpg", "author": "Michael Garlick", "license": "CC BY-SA 2.0", "page": "https://commons.wikimedia.org/wiki/File:Newark-on-Trent,_Interior_of_%27Cherizena_Coffee_Shop%27,_23-24_Stodman_Street_-_geograph.org.uk_-_7846323.jpg"},
  {"file": "cake", "title": "Pasteries & sweet cakes.jpg", "author": "Donna Alvita", "license": "CC BY-SA 4.0", "page": "https://commons.wikimedia.org/wiki/File:Pasteries_%26_sweet_cakes.jpg"},
  {"file": "ceviche", "title": "Ceviche at the Municipal Market of Sao Paulo.jpg", "author": "Wilfredo Rodríguez (Wilfredor)", "license": "CC0", "page": "https://commons.wikimedia.org/wiki/File:Ceviche_at_the_Municipal_Market_of_Sao_Paulo.jpg"},
  {"file": "ceviche2", "title": "Ceviche from Peru.jpg", "author": "David and Katarina", "license": "CC BY 2.0", "page": "https://commons.wikimedia.org/wiki/File:Ceviche_from_Peru.jpg"},
  {"file": "cocktail", "title": "Refreshing cocktail served in a glass with a slice of citrus and ice on a vibrant bar background.jpg", "author": "Shixart1985", "license": "CC BY 2.0", "page": "https://commons.wikimedia.org/wiki/File:Refreshing_cocktail_served_in_a_glass_with_a_slice_of_citrus_and_ice_on_a_vibrant_bar_background.jpg"},
  {"file": "croissant", "title": "Le Croissant French Bakery - November 2023 - Sarah Stierch 06.jpg", "author": "Missvain", "license": "CC BY 4.0", "page": "https://commons.wikimedia.org/wiki/File:Le_Croissant_French_Bakery_-_November_2023_-_Sarah_Stierch_06.jpg"},
  {"file": "grill", "title": "Charcoal grill.jpg", "author": "T.Tseng", "license": "CC BY 2.0", "page": "https://commons.wikimedia.org/wiki/File:Charcoal_grill.jpg"},
  {"file": "hero", "title": "Cooking, 2015.jpg", "author": "Matthias Ripp", "license": "CC BY 2.0", "page": "https://commons.wikimedia.org/wiki/File:Cooking,_2015.jpg"},
  {"file": "hotel", "title": "Breakfast buffet Marriott Hotel Lima 01.jpg", "author": "Kim", "license": "CC BY-SA 2.0", "page": "https://commons.wikimedia.org/wiki/File:Breakfast_buffet_Marriott_Hotel_Lima_01.jpg"},
  {"file": "kitchen", "title": "Kitchen setup showcasing grilling equipment and cooking tools at a busy restaurant undefined.jpg", "author": "Shixart1985", "license": "CC BY 2.0", "page": "https://commons.wikimedia.org/wiki/File:Kitchen_setup_showcasing_grilling_equipment_and_cooking_tools_at_a_busy_restaurant_undefined.jpg"},
  {"file": "latte", "title": "Hearts in latte art, Kraków, Poland, 2023.jpg", "author": "Kgbo", "license": "CC BY-SA 4.0", "page": "https://commons.wikimedia.org/wiki/File:Hearts_in_latte_art,_Krak%C3%B3w,_Poland,_2023.jpg"},
  {"file": "plating", "title": "Eighth Army Chef of the Year competition (9182185).jpg", "author": "U.S. Army photo by Cpl. Hyung Ju Lee", "license": "Public domain", "page": "https://commons.wikimedia.org/wiki/File:Eighth_Army_Chef_of_the_Year_competition_(9182185).jpg"},
  {"file": "prep", "title": "Chef prepares fresh ingredients by chopping red vegetables.jpg", "author": "Shixart1985", "license": "CC BY 2.0", "page": "https://commons.wikimedia.org/wiki/File:Chef_prepares_fresh_ingredients_by_chopping_red_vegetables.jpg"},
  {"file": "ramen", "title": "Ramen Bowl 2.jpg", "author": "Shisma", "license": "CC BY 4.0", "page": "https://commons.wikimedia.org/wiki/File:Ramen_Bowl_2.jpg"},
  {"file": "sancocho", "title": "Sancocho 1.jpg", "author": "Caldobasico", "license": "CC BY-SA 4.0", "page": "https://commons.wikimedia.org/wiki/File:Sancocho_1.jpg"},
  {"file": "steak", "title": "Grilled steak served on a plate with avocado and sauce.jpg", "author": "Shixart1985", "license": "CC BY 2.0", "page": "https://commons.wikimedia.org/wiki/File:Grilled_steak_served_on_a_plate_with_avocado_and_sauce.jpg"},
  {"file": "team", "title": "Staff in a kitchen restaurant, Goa.jpg", "author": "Fredericknoronha", "license": "CC BY-SA 4.0", "page": "https://commons.wikimedia.org/wiki/File:Staff_in_a_kitchen_restaurant,_Goa.jpg"},
]
