/**
 * Maharashtra-only Location Dataset (36 Districts, 358 Talukas, Official District HQ PIN Codes)
 * + Live India Post Open API integration (https://api.postalpincode.in)
 */
var MAHARASHTRA_STATE = 'Maharashtra';

var MAHARASHTRA_DISTRICTS_TALUKAS = {
	'Ahilyanagar (Ahmednagar)': ['Akole', 'Jamkhed', 'Karjat', 'Kopargaon', 'Nagar', 'Nevasa', 'Parner', 'Pathardi', 'Rahata', 'Rahuri', 'Sangamner', 'Shevgaon', 'Shrigonda', 'Shrirampur'],
	'Akola': ['Akola', 'Akot', 'Balapur', 'Barshitakli', 'Murtijapur', 'Patur', 'Telhara'],
	'Amravati': ['Achalpur', 'Amravati', 'Anjangaon Surji', 'Bhatkuli', 'Chandur Bazar', 'Chandur Railway', 'Chikhaldara', 'Daryapur', 'Dhamangaon Railway', 'Dharni', 'Morshi', 'Nandgaon Khandeshwar', 'Teosa', 'Warud'],
	'Beed': ['Ambejogai', 'Ashti', 'Beed', 'Dharur', 'Georai', 'Kaij', 'Majalgaon', 'Parli', 'Patoda', 'Shirur Kasar', 'Wadwani'],
	'Bhandara': ['Bhandara', 'Lakhandur', 'Lakhani', 'Mohadi', 'Pauni', 'Sakoli', 'Tumsar'],
	'Buldhana': ['Buldhana', 'Chikhli', 'Deulgaon Raja', 'Jalgaon Jamod', 'Khamgaon', 'Lonar', 'Malkapur', 'Mehkar', 'Motala', 'Nandura', 'Sangrampur', 'Shegaon', 'Sindkhed Raja'],
	'Chandrapur': ['Ballarpur', 'Bhadravati', 'Brahmapuri', 'Chandrapur', 'Chimur', 'Gondpipri', 'Jivati', 'Korpana', 'Mul', 'Nagbhid', 'Pombhurna', 'Rajura', 'Saoli', 'Sindewahi', 'Warora'],
	'Chhatrapati Sambhajinagar': ['Chhatrapati Sambhajinagar', 'Gangapur', 'Kannad', 'Khuldabad', 'Paithan', 'Phulambri', 'Sillod', 'Soegaon', 'Vaijapur'],
	'Dharashiv (Osmanabad)': ['Bhoom', 'Dharashiv', 'Kalamb', 'Lohara', 'Omerga', 'Paranda', 'Tuljapur', 'Washi'],
	'Dhule': ['Dhule', 'Sakri', 'Shirpur', 'Sindkheda'],
	'Gadchiroli': ['Aheri', 'Armori', 'Bhamragad', 'Chamorshi', 'Desaiganj (Wadsa)', 'Dhanora', 'Etapalli', 'Gadchiroli', 'Korchi', 'Kurkheda', 'Mulchera', 'Sironcha'],
	'Gondia': ['Amgaon', 'Arjuni Morgaon', 'Deori', 'Gondia', 'Goregaon', 'Sadak Arjuni', 'Salekasa', 'Tirora'],
	'Hingoli': ['Aundha Nagnath', 'Basmath', 'Hingoli', 'Kalamnuri', 'Sengaon'],
	'Jalgaon': ['Amalner', 'Bhadgaon', 'Bhusawal', 'Bodwad', 'Chalisgaon', 'Chopda', 'Dharangaon', 'Erandol', 'Jalgaon', 'Jamner', 'Muktainagar', 'Pachora', 'Parola', 'Raver', 'Yawal'],
	'Jalna': ['Ambad', 'Badnapur', 'Bhokardan', 'Ghansawangi', 'Jafrabad', 'Jalna', 'Mantha', 'Partur'],
	'Kolhapur': ['Ajra', 'Bhudargad', 'Chandgad', 'Gadhinglaj', 'Gaganbawada', 'Hatkanangale', 'Kagal', 'Karveer', 'Panhala', 'Radhanagari', 'Shahuwadi', 'Shirol'],
	'Latur': ['Ahmadpur', 'Ausa', 'Chakur', 'Deoni', 'Jalkot', 'Latur', 'Nilanga', 'Renapur', 'Shirur Anantpal', 'Udgir'],
	'Mumbai City': ['Mumbai City'],
	'Mumbai Suburban': ['Andheri', 'Borivali', 'Kurla'],
	'Nagpur': ['Bhiwapur', 'Hingna', 'Kalameshwar', 'Kamptee', 'Katol', 'Kuhi', 'Mauda', 'Nagpur (Rural)', 'Nagpur (Urban)', 'Narkhed', 'Parseoni', 'Ramtek', 'Savner', 'Umred'],
	'Nanded': ['Ardhapur', 'Bhokar', 'Biloli', 'Deglur', 'Dharmabad', 'Hadgaon', 'Himayatnagar', 'Kandhar', 'Kinwat', 'Loha', 'Mahur', 'Mudkhed', 'Mukhed', 'Naigaon (Khairgaon)', 'Nanded', 'Umri'],
	'Nandurbar': ['Akkalkuwa', 'Akrani (Dhadgaon)', 'Nandurbar', 'Nawapur', 'Shahada', 'Taloda'],
	'Nashik': ['Baglan (Satana)', 'Chandwad', 'Deola', 'Dindori', 'Igatpuri', 'Kalwan', 'Malegaon', 'Nandgaon', 'Nashik', 'Niphad', 'Peth', 'Sinnar', 'Surgana', 'Trimbakeshwar', 'Yeola'],
	'Palghar': ['Dahanu', 'Jawhar', 'Mokhada', 'Palghar', 'Talasari', 'Vasai', 'Vikramgad', 'Wada'],
	'Parbhani': ['Gangakhed', 'Jintur', 'Manwath', 'Palam', 'Parbhani', 'Pathri', 'Purna', 'Sailu', 'Sonpeth'],
	'Pune': ['Ambegaon', 'Baramati', 'Bhor', 'Daund', 'Haveli', 'Indapur', 'Junnar', 'Khed (Rajgurunagar)', 'Maval', 'Mulshi', 'Pune City', 'Purandar', 'Shirur', 'Velhe'],
	'Raigad': ['Alibag', 'Karjat', 'Khalapur', 'Mahad', 'Mangaon', 'Mhasla', 'Murud', 'Panvel', 'Pen', 'Poladpur', 'Roha', 'Shrivardhan', 'Sudhagad', 'Tala', 'Uran'],
	'Ratnagiri': ['Chiplun', 'Dapoli', 'Guhagar', 'Khed', 'Lanja', 'Mandangad', 'Rajapur', 'Ratnagiri', 'Sangameshwar'],
	'Sangli': ['Atpadi', 'Jat', 'Kadegaon', 'Kavathe Mahankal', 'Khanapur (Vita)', 'Miraj', 'Palus', 'Shirala', 'Tasgaon', 'Walwa'],
	'Satara': ['Jaoli', 'Karad', 'Khandala', 'Khatav', 'Koregaon', 'Mahabaleshwar', 'Man', 'Patan', 'Phaltan', 'Satara', 'Wai'],
	'Sindhudurg': ['Devgad', 'Dodamarg', 'Kankavli', 'Kudal', 'Malvan', 'Sawantwadi', 'Vaibhavwadi', 'Vengurla'],
	'Solapur': ['Akkalkot', 'Barshi', 'Karmala', 'Madha', 'Malshiras', 'Mangalvedhe', 'Mohol', 'Pandharpur', 'Sangola', 'Solapur North', 'Solapur South'],
	'Thane': ['Ambernath', 'Bhiwandi', 'Kalyan', 'Murbad', 'Shahapur', 'Thane', 'Ulhasnagar'],
	'Wardha': ['Arvi', 'Ashti', 'Deoli', 'Hinganghat', 'Karanja', 'Samudrapur', 'Seloo', 'Wardha'],
	'Washim': ['Karanja', 'Malegaon', 'Mangrulpir', 'Manora', 'Risod', 'Washim'],
	'Yavatmal': ['Arni', 'Babhulgaon', 'Darwha', 'Digras', 'Ghatanji', 'Kalamb', 'Kelapur (Pandharkawada)', 'Mahagaon', 'Maregaon', 'Ner', 'Pusad', 'Ralegaon', 'Umarkhed', 'Wani', 'Yavatmal', 'Zari Jamani']
};

// Official Zilla Parishad / District Headquarters 6-digit PIN codes for instant auto-fill
var MAHARASHTRA_DISTRICT_HQ_PIN = {
	'Ahilyanagar (Ahmednagar)': '414001',
	'Akola': '444001',
	'Amravati': '444601',
	'Beed': '431122',
	'Bhandara': '441904',
	'Buldhana': '443001',
	'Chandrapur': '442401',
	'Chhatrapati Sambhajinagar': '431001',
	'Dharashiv (Osmanabad)': '413501',
	'Dhule': '424001',
	'Gadchiroli': '442605',
	'Gondia': '441601',
	'Hingoli': '431513',
	'Jalgaon': '425001',
	'Jalna': '431203',
	'Kolhapur': '416001',
	'Latur': '413512',
	'Mumbai City': '400001',
	'Mumbai Suburban': '400051',
	'Nagpur': '440001',
	'Nanded': '431601',
	'Nandurbar': '425412',
	'Nashik': '422001',
	'Palghar': '401404',
	'Parbhani': '431401',
	'Pune': '411001',
	'Raigad': '402201',
	'Ratnagiri': '415612',
	'Sangli': '416416',
	'Satara': '415001',
	'Sindhudurg': '416812',
	'Solapur': '413001',
	'Thane': '400601',
	'Wardha': '442001',
	'Washim': '444505',
	'Yavatmal': '445001'
};

// Default HQ City name where different from the district display label
var MAHARASHTRA_DISTRICT_HQ_CITY = {
	'Ahilyanagar (Ahmednagar)': 'Ahilyanagar',
	'Dharashiv (Osmanabad)': 'Dharashiv',
	'Mumbai City': 'Mumbai',
	'Mumbai Suburban': 'Mumbai',
	'Raigad': 'Alibag',
	'Sindhudurg': 'Oros'
};

// Maps alternate / older India Post API district spellings to canonical keys above
var MH_DISTRICT_ALIASES = {
	'ahmednagar': 'Ahilyanagar (Ahmednagar)',
	'ahmadnagar': 'Ahilyanagar (Ahmednagar)',
	'ahilyanagar': 'Ahilyanagar (Ahmednagar)',
	'aurangabad': 'Chhatrapati Sambhajinagar',
	'sambhajinagar': 'Chhatrapati Sambhajinagar',
	'chhatrapati sambhajinagar': 'Chhatrapati Sambhajinagar',
	'osmanabad': 'Dharashiv (Osmanabad)',
	'dharashiv': 'Dharashiv (Osmanabad)',
	'buldana': 'Buldhana',
	'gondiya': 'Gondia',
	'raigarh': 'Raigad',
	'raigarh(mh)': 'Raigad',
	'bid': 'Beed',
	'mumbai': 'Mumbai City',
	'mumbai suburban': 'Mumbai Suburban'
};

function getMaharashtraDistricts() {
	return Object.keys(MAHARASHTRA_DISTRICTS_TALUKAS).sort();
}

function getMaharashtraTalukas(district) {
	var canonical = resolveMaharashtraDistrict(district);
	return canonical ? MAHARASHTRA_DISTRICTS_TALUKAS[canonical].slice() : [];
}

function getDistrictHqPinCode(district) {
	var canonical = resolveMaharashtraDistrict(district);
	return canonical ? (MAHARASHTRA_DISTRICT_HQ_PIN[canonical] || '') : '';
}

function getDistrictDefaultCity(district) {
	var canonical = resolveMaharashtraDistrict(district);
	if (!canonical) return '';
	return MAHARASHTRA_DISTRICT_HQ_CITY[canonical] || canonical;
}

function resolveMaharashtraDistrict(rawDistrict) {
	if (!rawDistrict) return '';
	var trimmed = rawDistrict.trim();
	if (MAHARASHTRA_DISTRICTS_TALUKAS[trimmed]) return trimmed;

	var lower = trimmed.toLowerCase();
	if (MH_DISTRICT_ALIASES[lower]) return MH_DISTRICT_ALIASES[lower];

	var districts = Object.keys(MAHARASHTRA_DISTRICTS_TALUKAS);
	for (var i = 0; i < districts.length; i++) {
		if (districts[i].toLowerCase() === lower || districts[i].toLowerCase().indexOf(lower) !== -1) {
			return districts[i];
		}
	}
	return '';
}

function resolveMaharashtraTaluka(district, rawTaluka) {
	var talukas = getMaharashtraTalukas(district);
	if (!talukas.length || !rawTaluka) return '';

	var cleaned = rawTaluka.trim();
	if (!cleaned || cleaned.toUpperCase() === 'NA' || cleaned.toUpperCase() === 'N.A.') return '';

	var lower = cleaned.toLowerCase();
	for (var i = 0; i < talukas.length; i++) {
		if (talukas[i].toLowerCase() === lower) return talukas[i];
	}
	if (lower === 'north solapur') return 'Solapur North';
	if (lower === 'south solapur') return 'Solapur South';
	if (lower === 'aurangabad' && talukas.indexOf('Chhatrapati Sambhajinagar') !== -1) return 'Chhatrapati Sambhajinagar';
	if (lower === 'osmanabad' && talukas.indexOf('Dharashiv') !== -1) return 'Dharashiv';

	for (var j = 0; j < talukas.length; j++) {
		var tLower = talukas[j].toLowerCase();
		if (tLower.indexOf(lower) !== -1 || lower.indexOf(tLower) !== -1) {
			return talukas[j];
		}
	}
	return '';
}

/**
 * Forward Lookup: 6-digit PIN Code -> Maharashtra State, District, Taluka, City
 */
async function lookupMaharashtraPinCode(pinCode) {
	try {
		var response = await fetch('https://api.postalpincode.in/pincode/' + encodeURIComponent(pinCode));
		if (!response.ok) {
			return { ok: false, networkError: true, error: 'Location API unavailable. Select District & Taluka manually.' };
		}

		var payload = await response.json();
		var entry = Array.isArray(payload) ? payload[0] : null;
		if (!entry || entry.Status !== 'Success' || !Array.isArray(entry.PostOffice) || !entry.PostOffice.length) {
			return { ok: false, error: 'No location found for PIN code ' + pinCode + '.' };
		}

		var first = entry.PostOffice[0];
		var apiState = (first.State || '').trim();
		if (apiState.toLowerCase() !== 'maharashtra') {
			return {
				ok: false,
				wrongState: true,
				error: 'PIN ' + pinCode + ' belongs to ' + (apiState || 'another state') + '. Only Maharashtra PIN codes are allowed.'
			};
		}

		var matchedDistrict = resolveMaharashtraDistrict(first.District);
		var matchedTaluka = '';
		var citiesSet = [];

		entry.PostOffice.forEach(function (po) {
			if (!matchedTaluka && po.Block) {
				matchedTaluka = resolveMaharashtraTaluka(matchedDistrict, po.Block);
			}
			var cityCandidate = (po.Name || '').trim();
			if (cityCandidate && citiesSet.indexOf(cityCandidate) === -1) {
				citiesSet.push(cityCandidate);
			}
		});

		if (!matchedTaluka && first.Division) {
			matchedTaluka = resolveMaharashtraTaluka(matchedDistrict, first.Division);
		}
		if (!matchedTaluka && first.Name) {
			matchedTaluka = resolveMaharashtraTaluka(matchedDistrict, first.Name);
		}

		var primaryCity = (first.Block && first.Block !== 'NA')
			? first.Block
			: (first.Division || first.Name || matchedDistrict);

		return {
			ok: true,
			state: MAHARASHTRA_STATE,
			district: matchedDistrict,
			taluka: matchedTaluka,
			city: primaryCity,
			cities: citiesSet
		};
	} catch (err) {
		return { ok: false, networkError: true, error: 'Could not reach PIN API. You can select District & Taluka manually.' };
	}
}

/**
 * Reverse Lookup: District + Taluka -> Exact Taluka PIN Code & City suggestions
 * Falls back cleanly to the District HQ PIN if the API has no exact post office match.
 */
async function lookupMaharashtraPinByTaluka(district, taluka) {
	var canonicalDistrict = resolveMaharashtraDistrict(district);
	var fallbackPin = getDistrictHqPinCode(canonicalDistrict);
	var cleanTerm = (taluka || '').replace(/\s*\([^)]*\)/g, '').trim();

	// Map renamed cities back to India Post's older searchable post office names if needed
	var queryMap = {
		'chhatrapati sambhajinagar': 'Aurangabad',
		'dharashiv': 'Osmanabad',
		'nagpur': 'Nagpur',
		'pune city': 'Pune',
		'solapur north': 'Solapur',
		'solapur south': 'Solapur',
		'mumbai city': 'Mumbai'
	};
	var searchName = queryMap[cleanTerm.toLowerCase()] || cleanTerm;

	if (!searchName) {
		return { ok: !!fallbackPin, pinCode: fallbackPin, city: getDistrictDefaultCity(canonicalDistrict), cities: [] };
	}

	try {
		var response = await fetch('https://api.postalpincode.in/postoffice/' + encodeURIComponent(searchName));
		if (!response.ok) {
			return { ok: !!fallbackPin, pinCode: fallbackPin, city: cleanTerm, cities: [] };
		}

		var payload = await response.json();
		var entry = Array.isArray(payload) ? payload[0] : null;
		if (!entry || entry.Status !== 'Success' || !Array.isArray(entry.PostOffice)) {
			return { ok: !!fallbackPin, pinCode: fallbackPin, city: cleanTerm, cities: [] };
		}

		// Filter strictly to Maharashtra and the selected District
		var matchingOffices = entry.PostOffice.filter(function (po) {
			var isMh = (po.State || '').trim().toLowerCase() === 'maharashtra';
			if (!isMh) return false;
			return resolveMaharashtraDistrict(po.District) === canonicalDistrict;
		});

		if (!matchingOffices.length) {
			return { ok: !!fallbackPin, pinCode: fallbackPin, city: cleanTerm, cities: [] };
		}

		// Prefer Sub Office / Head Office over Branch Office for cleaner main town PIN
		var best = matchingOffices.find(function (po) {
			var type = (po.BranchType || '').toLowerCase();
			return type.indexOf('head') !== -1 || type.indexOf('sub') !== -1;
		}) || matchingOffices[0];

		var cities = [];
		matchingOffices.forEach(function (po) {
			if (po.Name && cities.indexOf(po.Name) === -1) cities.push(po.Name);
		});

		return {
			ok: true,
			pinCode: (best.Pincode || fallbackPin),
			city: cleanTerm,
			cities: cities
		};
	} catch (err) {
		return { ok: !!fallbackPin, pinCode: fallbackPin, city: cleanTerm, cities: [] };
	}
}